import { supabase } from "@/lib/supabase";
import { User } from "@/types/database";
import { Session, User as AuthUser } from "@supabase/supabase-js";
import {
  createContext,
  useRef,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { AppState, AppStateStatus } from "react-native";

type AuthContextType = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refetchUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const syncInFlightRef = useRef<Promise<void> | null>(null);

  const fetchUserProfile = useCallback(async (authUser: AuthUser, retries = 6): Promise<void> => {
    console.log("=== fetchUserProfile ===");
    console.log("authUser.id:", authUser.id);
    console.log("authUser.email:", authUser.email);
    console.log("authUser.user_metadata:", JSON.stringify(authUser.user_metadata, null, 2));

    const profileDefaults = {
      id: authUser.id,
      email: authUser.email!,
      full_name:
        authUser.user_metadata?.full_name ||
        authUser.user_metadata?.name ||
        authUser.email?.split("@")[0] ||
        null,
      avatar_url:
        authUser.user_metadata?.avatar_url ||
        authUser.user_metadata?.picture ||
        null,
    };

    try {
      // Wait for DB trigger/profile creation after first OAuth login.
      for (let attempt = 0; attempt <= retries; attempt++) {
        console.log("[auth-debug] fetch attempt", {
          attempt,
          retries,
          authUserId: authUser.id,
        });

        const { data, error } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .single();

        console.log("DB fetch result - data:", JSON.stringify(data, null, 2));
        console.log("DB fetch result - error:", error);
        console.log("[auth-debug] fetch result summary", {
          hasData: !!data,
          dataId: data?.id ?? null,
          errorCode: error?.code ?? null,
        });

        if (!error && data) {
          // Check if profile is incomplete (missing full_name or avatar)
          const needsUpdate = !data.full_name || (!data.avatar_url && (authUser.user_metadata?.avatar_url || authUser.user_metadata?.picture));
          console.log("needsUpdate:", needsUpdate);

          if (needsUpdate) {
            const updateData = {
              full_name: data.full_name ||
                authUser.user_metadata?.full_name ||
                authUser.user_metadata?.name ||
                authUser.email?.split("@")[0],
              avatar_url: data.avatar_url ||
                authUser.user_metadata?.avatar_url ||
                authUser.user_metadata?.picture ||
                null,
            };
            console.log("Updating with data:", updateData);

            const { data: updatedUser, error: updateError } = await supabase
              .from("users")
              .update(updateData)
              .eq("id", authUser.id)
              .select()
              .single();

            console.log("Update result:", updatedUser, updateError);

            if (!updateError && updatedUser) {
              setUser(updatedUser);
            } else {
              setUser(data);
            }
          } else {
            setUser(data);
          }

          return;
        }

        if (error?.code === "PGRST116" && attempt < retries) {
          const waitMs = 400 + attempt * 200;
          console.log("User not found, retrying...", attempt + 1, "wait:", waitMs);
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          continue;
        }

        if (error && error.code !== "PGRST116") {
          throw error;
        }

        break;
      }

      console.log("Creating or syncing user manually...");
      const { data: upsertedUser, error: upsertError } = await supabase
        .from("users")
        .upsert(profileDefaults, { onConflict: "id" })
        .select()
        .single();

      console.log("Upsert result:", upsertedUser, upsertError);

      if (upsertError) {
        throw upsertError;
      }

      if (upsertedUser) {
        setUser(upsertedUser);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const applySessionProfile = useCallback(async (nextSession: Session | null, source: string) => {
    console.log("[auth-debug] applySessionProfile", {
      source,
      hasSession: !!nextSession,
      sessionUserId: nextSession?.user?.id ?? null,
    });

    setSession(nextSession);

    if (nextSession?.user) {
      await fetchUserProfile(nextSession.user);
      return;
    }

    setUser(null);
    setLoading(false);
  }, [fetchUserProfile]);

  const syncSessionAndProfile = useCallback(async () => {
    if (syncInFlightRef.current) {
      console.log("[auth-debug] syncSessionAndProfile:reuse-inflight");
      await syncInFlightRef.current;
      return;
    }

    const syncTask = (async () => {
    console.log("[auth-debug] syncSessionAndProfile:start");
      const { data: { session: currentSession } } = await supabase.auth.getSession();

      console.log("[auth-debug] session snapshot", {
        hasSession: !!currentSession,
        sessionUserId: currentSession?.user?.id ?? null,
        sessionEmail: currentSession?.user?.email ?? null,
      });

      if (currentSession?.user) {
        console.log("[auth-debug] session present, fetching profile");
      } else {
        console.log("[auth-debug] no session, clearing user state");
      }

      await applySessionProfile(currentSession, "sync-session");
    })().finally(() => {
      syncInFlightRef.current = null;
    });

    syncInFlightRef.current = syncTask;
    await syncTask;
  }, [applySessionProfile]);

  useEffect(() => {
    // Get initial session and profile in a single flow.
    syncSessionAndProfile();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log("[auth-debug] onAuthStateChange", {
        event: _event,
        hasSession: !!session,
        sessionUserId: session?.user?.id ?? null,
      });

      // Avoid potential auth lock/deadlock by deferring async work outside callback tick.
      Promise.resolve().then(() => applySessionProfile(session, `auth-change:${_event}`));
    });

    return () => subscription.unsubscribe();
  }, [syncSessionAndProfile, applySessionProfile]);

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: "fuchibol://",
      },
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    setSession(null);
  };

  const refetchUser = useCallback(async () => {
    await syncSessionAndProfile();
  }, [syncSessionAndProfile]);

  useEffect(() => {
    let lastState = AppState.currentState;

    const subscription = AppState.addEventListener("change", async (nextState: AppStateStatus) => {
      const becameActive =
        (lastState === "inactive" || lastState === "background") &&
        nextState === "active";

      console.log("[auth-debug] app state changed", {
        from: lastState,
        to: nextState,
        becameActive,
      });

      lastState = nextState;

      if (becameActive) {
        await syncSessionAndProfile();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [syncSessionAndProfile]);

  return (
    <AuthContext.Provider
      value={{ session, user, loading, signInWithGoogle, signOut, refetchUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
