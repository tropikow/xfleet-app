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
      organizations: {
        Row: {
          id: string;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      memberships: {
        Row: {
          id: string;
          organization_id: string;
          user_id: string;
          role: Database["public"]["Enums"]["membership_role"];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          user_id: string;
          role?: Database["public"]["Enums"]["membership_role"];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          user_id?: string;
          role?: Database["public"]["Enums"]["membership_role"];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      drivers: {
        Row: {
          id: string;
          organization_id: string;
          full_name: string;
          document_id: string | null;
          license_number: string | null;
          license_expires_on: string | null;
          phone: string | null;
          email: string | null;
          is_active: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          full_name: string;
          document_id?: string | null;
          license_number?: string | null;
          license_expires_on?: string | null;
          phone?: string | null;
          email?: string | null;
          is_active?: boolean;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          full_name?: string;
          document_id?: string | null;
          license_number?: string | null;
          license_expires_on?: string | null;
          phone?: string | null;
          email?: string | null;
          is_active?: boolean;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      clients: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          type: Database["public"]["Enums"]["client_type"];
          tax_id: string | null;
          contact_person: string | null;
          email: string | null;
          phone: string | null;
          address: string | null;
          is_recurring: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          type?: Database["public"]["Enums"]["client_type"];
          tax_id?: string | null;
          contact_person?: string | null;
          email?: string | null;
          phone?: string | null;
          address?: string | null;
          is_recurring?: boolean;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name?: string;
          type?: Database["public"]["Enums"]["client_type"];
          tax_id?: string | null;
          contact_person?: string | null;
          email?: string | null;
          phone?: string | null;
          address?: string | null;
          is_recurring?: boolean;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      vehicles: {
        Row: {
          id: string;
          organization_id: string;
          plate: string;
          make: string | null;
          model: string | null;
          year: number | null;
          kind: Database["public"]["Enums"]["vehicle_kind"];
          status: Database["public"]["Enums"]["vehicle_status"];
          manager_id: string | null;
          driver_id: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          plate: string;
          make?: string | null;
          model?: string | null;
          year?: number | null;
          kind?: Database["public"]["Enums"]["vehicle_kind"];
          status?: Database["public"]["Enums"]["vehicle_status"];
          manager_id?: string | null;
          driver_id?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          plate?: string;
          make?: string | null;
          model?: string | null;
          year?: number | null;
          kind?: Database["public"]["Enums"]["vehicle_kind"];
          status?: Database["public"]["Enums"]["vehicle_status"];
          manager_id?: string | null;
          driver_id?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      contracts: {
        Row: {
          id: string;
          organization_id: string;
          client_id: string | null;
          reference: string | null;
          purpose: Database["public"]["Enums"]["transport_purpose"];
          status: Database["public"]["Enums"]["contract_status"];
          start_date: string;
          end_date: string | null;
          amount: number;
          currency: string;
          is_recurring: boolean;
          recurrence_frequency: Database["public"]["Enums"]["recurrence_frequency"];
          recurrence_interval: number;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          client_id?: string | null;
          reference?: string | null;
          purpose?: Database["public"]["Enums"]["transport_purpose"];
          status?: Database["public"]["Enums"]["contract_status"];
          start_date: string;
          end_date?: string | null;
          amount?: number;
          currency?: string;
          is_recurring?: boolean;
          recurrence_frequency?: Database["public"]["Enums"]["recurrence_frequency"];
          recurrence_interval?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          client_id?: string | null;
          reference?: string | null;
          purpose?: Database["public"]["Enums"]["transport_purpose"];
          status?: Database["public"]["Enums"]["contract_status"];
          start_date?: string;
          end_date?: string | null;
          amount?: number;
          currency?: string;
          is_recurring?: boolean;
          recurrence_frequency?: Database["public"]["Enums"]["recurrence_frequency"];
          recurrence_interval?: number;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      contract_vehicles: {
        Row: {
          id: string;
          organization_id: string;
          contract_id: string;
          vehicle_id: string;
          driver_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          contract_id: string;
          vehicle_id: string;
          driver_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          contract_id?: string;
          vehicle_id?: string;
          driver_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_org_member: {
        Args: { org: string };
        Returns: boolean;
      };
      has_org_role: {
        Args: { org: string; roles: string[] };
        Returns: boolean;
      };
      shares_organization: {
        Args: { target: string };
        Returns: boolean;
      };
    };
    Enums: {
      membership_role: "owner" | "manager" | "viewer";
      vehicle_status: "available" | "rented" | "maintenance" | "out_of_service";
      vehicle_kind: "car" | "van" | "truck" | "bus" | "motorcycle" | "other";
      client_type: "individual" | "company";
      contract_status: "draft" | "active" | "completed" | "cancelled";
      recurrence_frequency:
        | "none"
        | "daily"
        | "weekly"
        | "monthly"
        | "yearly";
      transport_purpose: "cargo" | "passengers" | "valuables" | "mixed";
    };
    CompositeTypes: Record<string, never>;
  };
};

type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];

export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];

export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];

export type Enums<T extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][T];
