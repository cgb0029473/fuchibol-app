export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      groups: {
        Row: {
          id: string;
          name: string;
          code: string;
          max_players: number;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          code: string;
          max_players?: number;
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          code?: string;
          max_players?: number;
          created_by?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "groups_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      group_members: {
        Row: {
          id: string;
          group_id: string;
          user_id: string;
          role: "player" | "admin";
          joined_at: string;
        };
        Insert: {
          id?: string;
          group_id: string;
          user_id: string;
          role?: "player" | "admin";
          joined_at?: string;
        };
        Update: {
          id?: string;
          group_id?: string;
          user_id?: string;
          role?: "player" | "admin";
          joined_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "group_members_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      matches: {
        Row: {
          id: string;
          group_id: string;
          scheduled_date: string;
          location: string | null;
          notes: string | null;
          status: "upcoming" | "completed" | "cancelled";
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          group_id: string;
          scheduled_date: string;
          location?: string | null;
          notes?: string | null;
          status?: "upcoming" | "completed" | "cancelled";
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          group_id?: string;
          scheduled_date?: string;
          location?: string | null;
          notes?: string | null;
          status?: "upcoming" | "completed" | "cancelled";
          created_by?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "matches_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "matches_group_id_fkey";
            columns: ["group_id"];
            isOneToOne: false;
            referencedRelation: "groups";
            referencedColumns: ["id"];
          },
        ];
      };
      attendances: {
        Row: {
          id: string;
          match_id: string;
          user_id: string;
          status: "confirmed" | "declined" | "maybe";
          position: number | null;
          confirmed_at: string;
        };
        Insert: {
          id?: string;
          match_id: string;
          user_id: string;
          status?: "confirmed" | "declined" | "maybe";
          position?: number | null;
          confirmed_at?: string;
        };
        Update: {
          id?: string;
          match_id?: string;
          user_id?: string;
          status?: "confirmed" | "declined" | "maybe";
          position?: number | null;
          confirmed_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "attendances_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "matches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "attendances_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database["public"];

export type Tables<
  TableName extends keyof PublicSchema["Tables"],
> = PublicSchema["Tables"][TableName]["Row"];

export type TablesInsert<
  TableName extends keyof PublicSchema["Tables"],
> = PublicSchema["Tables"][TableName]["Insert"];

export type TablesUpdate<
  TableName extends keyof PublicSchema["Tables"],
> = PublicSchema["Tables"][TableName]["Update"];

// Helper types
export type User = Database["public"]["Tables"]["users"]["Row"];
export type Group = Database["public"]["Tables"]["groups"]["Row"];
export type GroupMember = Database["public"]["Tables"]["group_members"]["Row"];
export type Match = Database["public"]["Tables"]["matches"]["Row"];
export type Attendance = Database["public"]["Tables"]["attendances"]["Row"];

// Extended types con relaciones
export type GroupWithMembers = Group & {
  members: (GroupMember & { user: User })[];
};

export type MatchWithAttendances = Match & {
  attendances: (Attendance & { user: User })[];
  group: Group;
};

export type AttendanceWithUser = Attendance & {
  user: User;
};
