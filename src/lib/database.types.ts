export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      branches: {
        Row: {
          id: string
          name: string
          address: string
          phone: string | null
          email: string | null
          manager_id: string | null
          is_active: boolean
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          address: string
          phone?: string | null
          email?: string | null
          manager_id?: string | null
          is_active?: boolean
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          address?: string
          phone?: string | null
          email?: string | null
          manager_id?: string | null
          is_active?: boolean
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          email: string
          display_name: string
          phone: string | null
          role: 'admin' | 'cashier' | 'kitchen' | 'rider' | 'manager'
          branch_id: string | null
          avatar_url: string | null
          is_active: boolean
          last_login: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          display_name: string
          phone?: string | null
          role?: 'admin' | 'cashier' | 'kitchen' | 'rider' | 'manager'
          branch_id?: string | null
          avatar_url?: string | null
          is_active?: boolean
          last_login?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          display_name?: string
          phone?: string | null
          role?: 'admin' | 'cashier' | 'kitchen' | 'rider' | 'manager'
          branch_id?: string | null
          avatar_url?: string | null
          is_active?: boolean
          last_login?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      customers: {
        Row: {
          id: string
          phone: string | null
          email: string | null
          first_name: string | null
          last_name: string | null
          date_of_birth: string | null
          loyalty_points: number
          total_orders: number
          total_spent: number
          preferred_branch_id: string | null
          notes: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          phone?: string | null
          email?: string | null
          first_name?: string | null
          last_name?: string | null
          date_of_birth?: string | null
          loyalty_points?: number
          total_orders?: number
          total_spent?: number
          preferred_branch_id?: string | null
          notes?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          phone?: string | null
          email?: string | null
          first_name?: string | null
          last_name?: string | null
          date_of_birth?: string | null
          loyalty_points?: number
          total_orders?: number
          total_spent?: number
          preferred_branch_id?: string | null
          notes?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          description: string | null
          category_type: 'pizza' | 'appetizer' | 'beverage' | 'dessert' | 'combo' | 'side'
          sort_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          category_type: 'pizza' | 'appetizer' | 'beverage' | 'dessert' | 'combo' | 'side'
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          category_type?: 'pizza' | 'appetizer' | 'beverage' | 'dessert' | 'combo' | 'side'
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          name: string
          description: string | null
          category_id: string | null
          base_price: number
          cost_price: number | null
          sku: string | null
          image_url: string | null
          is_available: boolean
          is_featured: boolean
          preparation_time: number
          calories: number | null
          allergens: string[] | null
          nutritional_info: Json
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          category_id?: string | null
          base_price: number
          cost_price?: number | null
          sku?: string | null
          image_url?: string | null
          is_available?: boolean
          is_featured?: boolean
          preparation_time?: number
          calories?: number | null
          allergens?: string[] | null
          nutritional_info?: Json
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          category_id?: string | null
          base_price?: number
          cost_price?: number | null
          sku?: string | null
          image_url?: string | null
          is_available?: boolean
          is_featured?: boolean
          preparation_time?: number
          calories?: number | null
          allergens?: string[] | null
          nutritional_info?: Json
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      modifiers: {
        Row: {
          id: string
          name: string
          description: string | null
          modifier_type: string
          is_required: boolean
          max_selections: number
          sort_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          modifier_type: string
          is_required?: boolean
          max_selections?: number
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          modifier_type?: string
          is_required?: boolean
          max_selections?: number
          sort_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      modifier_options: {
        Row: {
          id: string
          modifier_id: string
          name: string
          price_adjustment: number
          is_default: boolean
          is_available: boolean
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          modifier_id: string
          name: string
          price_adjustment?: number
          is_default?: boolean
          is_available?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          modifier_id?: string
          name?: string
          price_adjustment?: number
          is_default?: boolean
          is_available?: boolean
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          order_number: string
          branch_id: string
          customer_id: string | null
          order_type: 'dine_in' | 'takeaway' | 'delivery'
          status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'completed'
          subtotal: number
          tax_amount: number
          discount_amount: number
          total_amount: number
          table_number: string | null
          delivery_address: string | null
          delivery_phone: string | null
          delivery_instructions: string | null
          estimated_delivery_time: string | null
          notes: string | null
          cashier_id: string | null
          kitchen_notes: string | null
          completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_number?: string
          branch_id: string
          customer_id?: string | null
          order_type: 'dine_in' | 'takeaway' | 'delivery'
          status?: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'completed'
          subtotal?: number
          tax_amount?: number
          discount_amount?: number
          total_amount?: number
          table_number?: string | null
          delivery_address?: string | null
          delivery_phone?: string | null
          delivery_instructions?: string | null
          estimated_delivery_time?: string | null
          notes?: string | null
          cashier_id?: string | null
          kitchen_notes?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_number?: string
          branch_id?: string
          customer_id?: string | null
          order_type?: 'dine_in' | 'takeaway' | 'delivery'
          status?: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'completed'
          subtotal?: number
          tax_amount?: number
          discount_amount?: number
          total_amount?: number
          table_number?: string | null
          delivery_address?: string | null
          delivery_phone?: string | null
          delivery_instructions?: string | null
          estimated_delivery_time?: string | null
          notes?: string | null
          cashier_id?: string | null
          kitchen_notes?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string | null
          quantity: number
          unit_price: number
          total_price: number
          notes: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id?: string | null
          quantity?: number
          unit_price: number
          total_price: number
          notes?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string | null
          quantity?: number
          unit_price?: number
          total_price?: number
          notes?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          order_id: string
          payment_method: 'cash' | 'card' | 'digital_wallet' | 'loyalty_points' | 'split'
          amount: number
          status: 'pending' | 'completed' | 'failed' | 'refunded' | 'partially_refunded'
          transaction_id: string | null
          reference_number: string | null
          processed_by: string | null
          processed_at: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          payment_method: 'cash' | 'card' | 'digital_wallet' | 'loyalty_points' | 'split'
          amount: number
          status?: 'pending' | 'completed' | 'failed' | 'refunded' | 'partially_refunded'
          transaction_id?: string | null
          reference_number?: string | null
          processed_by?: string | null
          processed_at?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          payment_method?: 'cash' | 'card' | 'digital_wallet' | 'loyalty_points' | 'split'
          amount?: number
          status?: 'pending' | 'completed' | 'failed' | 'refunded' | 'partially_refunded'
          transaction_id?: string | null
          reference_number?: string | null
          processed_by?: string | null
          processed_at?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      kitchen_orders: {
        Row: {
          id: string
          order_id: string
          order_item_id: string
          status: string
          priority: number
          estimated_time: number | null
          started_at: string | null
          completed_at: string | null
          assigned_to: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          order_item_id: string
          status?: string
          priority?: number
          estimated_time?: number | null
          started_at?: string | null
          completed_at?: string | null
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          order_item_id?: string
          status?: string
          priority?: number
          estimated_time?: number | null
          started_at?: string | null
          completed_at?: string | null
          assigned_to?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      order_summary: {
        Row: {
          id: string
          order_number: string
          branch_id: string
          branch_name: string
          customer_id: string | null
          customer_name: string | null
          customer_phone: string | null
          order_type: 'dine_in' | 'takeaway' | 'delivery'
          status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'completed'
          subtotal: number
          tax_amount: number
          discount_amount: number
          total_amount: number
          table_number: string | null
          delivery_address: string | null
          notes: string | null
          cashier_id: string | null
          cashier_name: string | null
          created_at: string
          updated_at: string
        }
      }
      kitchen_display: {
        Row: {
          id: string
          order_id: string
          order_number: string
          order_type: 'dine_in' | 'takeaway' | 'delivery'
          table_number: string | null
          order_item_id: string
          product_name: string
          quantity: number
          item_notes: string | null
          status: string
          priority: number
          estimated_time: number | null
          started_at: string | null
          completed_at: string | null
          assigned_to: string | null
          assigned_to_name: string | null
          created_at: string
          minutes_since_created: number
        }
      }
      inventory_alerts: {
        Row: {
          id: string
          branch_id: string
          branch_name: string
          ingredient_id: string
          ingredient_name: string
          current_stock: number
          minimum_stock: number
          maximum_stock: number | null
          alert_level: string
          last_restocked: string | null
          last_updated: string
        }
      }
    }
    Functions: {
      calculate_order_total: {
        Args: {
          order_uuid: string
        }
        Returns: number
      }
      check_inventory_availability: {
        Args: {
          branch_uuid: string
          product_uuid: string
          quantity: number
        }
        Returns: boolean
      }
    }
  }
}

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (Database["public"]["Tables"] & Database["public"]["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (Database["public"]["Tables"] &
        Database["public"]["Views"])
    ? (Database["public"]["Tables"] &
        Database["public"]["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof Database["public"]["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
    ? Database["public"]["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof Database["public"]["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof Database["public"]["Tables"]
    ? Database["public"]["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums = {
  user_role: 'admin' | 'cashier' | 'kitchen' | 'rider' | 'manager'
  order_status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'completed'
  payment_method: 'cash' | 'card' | 'digital_wallet' | 'loyalty_points' | 'split'
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded' | 'partially_refunded'
  order_type: 'dine_in' | 'takeaway' | 'delivery'
  product_category: 'pizza' | 'appetizer' | 'beverage' | 'dessert' | 'combo' | 'side'
  inventory_unit: 'kg' | 'g' | 'l' | 'ml' | 'piece' | 'box' | 'packet'
}
