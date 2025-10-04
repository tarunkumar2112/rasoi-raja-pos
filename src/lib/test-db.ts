import { supabase } from './supabase'

export async function testDatabaseConnection() {
  try {
    // Test if we can access the profiles table
    const { data, error } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)

    if (error) {
      console.error('Database connection test failed:', error)
      return { success: false, error }
    }

    console.log('Database connection successful')
    return { success: true, data }
  } catch (err) {
    console.error('Database connection test error:', err)
    return { success: false, error: err }
  }
}

export async function testTableExists(tableName: string) {
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .limit(1)

    if (error) {
      console.error(`Table ${tableName} test failed:`, error)
      return { exists: false, error }
    }

    console.log(`Table ${tableName} exists and is accessible`)
    return { exists: true, data }
  } catch (err) {
    console.error(`Table ${tableName} test error:`, err)
    return { exists: false, error: err }
  }
}
