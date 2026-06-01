export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          name: string
          phone: string
          role: 'seller' | 'customer' | 'reseller' | 'admin'
          store_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          name: string
          phone: string
          role?: 'seller' | 'customer' | 'reseller' | 'admin'
          store_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          phone?: string
          role?: 'seller' | 'customer' | 'reseller' | 'admin'
          store_name?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      products: {
        Row: {
          id: string
          seller_id: string
          title: string
          description: string | null
          sku: string
          price_poisha: number
          reseller_price_poisha: number
          cost_price_poisha: number
          status: 'active' | 'draft' | 'archived'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          seller_id: string
          title: string
          description?: string | null
          sku: string
          price_poisha: number
          reseller_price_poisha: number
          cost_price_poisha: number
          status?: 'active' | 'draft' | 'archived'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          seller_id?: string
          title?: string
          description?: string | null
          sku?: string
          price_poisha?: number
          reseller_price_poisha?: number
          cost_price_poisha?: number
          status?: 'active' | 'draft' | 'archived'
          created_at?: string
          updated_at?: string
        }
      }
      inventory_stock: {
        Row: {
          id: string
          product_id: string
          quantity: number
          low_stock_threshold: number
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          quantity?: number
          low_stock_threshold?: number
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          quantity?: number
          low_stock_threshold?: number
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          seller_id: string
          buyer_id: string | null
          reseller_id: string | null
          source: 'facebook_live' | 'facebook_messenger' | 'whatsapp' | 'manual' | 'reseller_portal'
          status: 'pending' | 'advance_pending' | 'paid' | 'shipped' | 'completed' | 'cancelled' | 'returned'
          total_price_poisha: number
          advance_paid_poisha: number
          cod_amount_poisha: number
          shipping_name: string
          shipping_phone: string
          shipping_address: string
          shipping_city: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          seller_id: string
          buyer_id?: string | null
          reseller_id?: string | null
          source?: 'facebook_live' | 'facebook_messenger' | 'whatsapp' | 'manual' | 'reseller_portal'
          status?: 'pending' | 'advance_pending' | 'paid' | 'shipped' | 'completed' | 'cancelled' | 'returned'
          total_price_poisha: number
          advance_paid_poisha?: number
          cod_amount_poisha?: number
          shipping_name: string
          shipping_phone: string
          shipping_address: string
          shipping_city: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          seller_id?: string
          buyer_id?: string | null
          reseller_id?: string | null
          source?: 'facebook_live' | 'facebook_messenger' | 'whatsapp' | 'manual' | 'reseller_portal'
          status?: 'pending' | 'advance_pending' | 'paid' | 'shipped' | 'completed' | 'cancelled' | 'returned'
          total_price_poisha?: number
          advance_paid_poisha?: number
          cod_amount_poisha?: number
          shipping_name?: string
          shipping_phone?: string
          shipping_address?: string
          shipping_city?: string
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          quantity: number
          price_poisha: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          quantity: number
          price_poisha: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          price_poisha?: number
          created_at?: string
        }
      }
      payments: {
        Row: {
          id: string
          order_id: string
          amount_poisha: number
          payment_method: 'bkash' | 'nagad' | 'sslcommerz' | 'cod' | 'card'
          transaction_id: string | null
          status: 'pending' | 'verified' | 'failed'
          verified_by: string | null
          raw_sms_payload: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          amount_poisha: number
          payment_method: 'bkash' | 'nagad' | 'sslcommerz' | 'cod' | 'card'
          transaction_id?: string | null
          status?: 'pending' | 'verified' | 'failed'
          verified_by?: string | null
          raw_sms_payload?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          amount_poisha?: number
          payment_method?: 'bkash' | 'nagad' | 'sslcommerz' | 'cod' | 'card'
          transaction_id?: string | null
          status?: 'pending' | 'verified' | 'failed'
          verified_by?: string | null
          raw_sms_payload?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      messages_conversations: {
        Row: {
          id: string
          seller_id: string
          customer_phone: string
          customer_name: string
          platform: 'facebook' | 'whatsapp' | 'in_app'
          last_message_content: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          seller_id: string
          customer_phone: string
          customer_name: string
          platform: 'facebook' | 'whatsapp' | 'in_app'
          last_message_content?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          seller_id?: string
          customer_phone?: string
          customer_name?: string
          platform?: 'facebook' | 'whatsapp' | 'in_app'
          last_message_content?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_id: string | null
          sender_type: 'seller' | 'customer' | 'system'
          content: string
          is_ai_assisted: boolean
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_id?: string | null
          sender_type: 'seller' | 'customer' | 'system'
          content: string
          is_ai_assisted?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          sender_id?: string | null
          sender_type?: 'seller' | 'customer' | 'system'
          content?: string
          is_ai_assisted?: boolean
          created_at?: string
        }
      }
      resellers: {
        Row: {
          id: string
          parent_seller_id: string
          approved: boolean
          commission_percentage: number
          created_at: string
        }
        Insert: {
          id: string
          parent_seller_id: string
          approved?: boolean
          commission_percentage?: number
          created_at?: string
        }
        Update: {
          id?: string
          parent_seller_id?: string
          approved?: boolean
          commission_percentage?: number
          created_at?: string
        }
      }
      reseller_orders: {
        Row: {
          id: string
          order_id: string
          reseller_id: string
          markup_amount_poisha: number
          commission_earned_poisha: number
          payout_status: 'unpaid' | 'paid'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_id: string
          reseller_id: string
          markup_amount_poisha?: number
          commission_earned_poisha?: number
          payout_status?: 'unpaid' | 'paid'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          reseller_id?: string
          markup_amount_poisha?: number
          commission_earned_poisha?: number
          payout_status?: 'unpaid' | 'paid'
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
