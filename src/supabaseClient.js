// src/supabaseClient.js
import { createClient } from '@supabase/supabase-js'

// Estas son las llaves que encontraste en Supabase:
// Configuración -> API
// ¡No compartas la llave 'anon' en un lugar público!

const supabaseUrl = 'https://rdlalnzixyiuxwxccwle.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJkbGFsbnppeHlpdXh3eGNjd2xlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIyMDQ5MDQsImV4cCI6MjA3Nzc4MDkwNH0.rRm3cb2fkmQnmfili4Q9WUDfuMMlsuHRco71LQOjZQQ'

export const supabase = createClient(supabaseUrl, supabaseKey)