// Supabase Client Initialization
let supabaseClient = null;

// Initialize Supabase client
function initSupabase() {
    if (typeof SUPABASE_CONFIG === 'undefined') {
        console.error('Supabase config not found. Make sure config.js is loaded.');
        return null;
    }

    try {
        supabaseClient = supabase.createClient(
            SUPABASE_CONFIG.url,
            SUPABASE_CONFIG.anonKey
        );
        console.log('Supabase client initialized');
        return supabaseClient;
    } catch (error) {
        console.error('Error initializing Supabase:', error);
        return null;
    }
}

// Initialize on load
if (typeof supabase !== 'undefined') {
    initSupabase();
} else {
    // Wait for supabase to load
    window.addEventListener('load', () => {
        if (typeof supabase !== 'undefined') {
            initSupabase();
        }
    });
}

// ============================================
// Users Table Operations
// ============================================

/**
 * Get current user
 */
async function getCurrentUser() {
    if (!supabaseClient) return null;
    
    try {
        const { data: { user }, error } = await supabaseClient.auth.getUser();
        if (error) throw error;
        return user;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

/**
 * Get user by ID from users table
 */
async function getUserById(userId) {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error getting user by ID:', error);
        return null;
    }
}

/**
 * Get all users
 */
async function getAllUsers() {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient
            .from('users')
            .select('*');
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error getting all users:', error);
        return null;
    }
}

/**
 * Create or update user
 */
async function upsertUser(userData) {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient
            .from('users')
            .upsert(userData, { onConflict: 'id' })
            .select()
            .single();
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error upserting user:', error);
        return null;
    }
}

/**
 * Update user
 */
async function updateUser(userId, updates) {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient
            .from('users')
            .update(updates)
            .eq('id', userId)
            .select()
            .single();
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error updating user:', error);
        return null;
    }
}

// ============================================
// Certificates Storage Bucket Operations
// ============================================

const CERTIFICATES_BUCKET = 'certificates';

/**
 * Upload certificate to storage
 */
async function uploadCertificate(file, fileName, metadata = {}) {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient.storage
            .from(CERTIFICATES_BUCKET)
            .upload(fileName, file, {
                cacheControl: '3600',
                upsert: true,
                metadata: metadata
            });
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error uploading certificate:', error);
        return null;
    }
}

/**
 * Get public URL for certificate
 */
function getCertificateUrl(fileName) {
    if (!supabaseClient) return null;
    
    try {
        const { data } = supabaseClient.storage
            .from(CERTIFICATES_BUCKET)
            .getPublicUrl(fileName);
        
        return data.publicUrl;
    } catch (error) {
        console.error('Error getting certificate URL:', error);
        return null;
    }
}

/**
 * Download certificate from storage
 */
async function downloadCertificate(fileName) {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient.storage
            .from(CERTIFICATES_BUCKET)
            .download(fileName);
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error downloading certificate:', error);
        return null;
    }
}

/**
 * List all certificates in storage
 */
async function listCertificates(folder = '') {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient.storage
            .from(CERTIFICATES_BUCKET)
            .list(folder);
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error listing certificates:', error);
        return null;
    }
}

/**
 * Delete certificate from storage
 */
async function deleteCertificate(fileName) {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient.storage
            .from(CERTIFICATES_BUCKET)
            .remove([fileName]);
        
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error deleting certificate:', error);
        return null;
    }
}

/**
 * Upload multiple certificates (batch)
 */
async function uploadCertificates(certificates) {
    if (!supabaseClient) return null;
    
    try {
        const uploadPromises = certificates.map(({ file, fileName, metadata }) =>
            uploadCertificate(file, fileName, metadata)
        );
        
        const results = await Promise.all(uploadPromises);
        return results;
    } catch (error) {
        console.error('Error uploading certificates batch:', error);
        return null;
    }
}

/**
 * Convert base64 image to blob for upload
 */
function base64ToBlob(base64, mimeType = 'image/png') {
    const byteString = atob(base64.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeType });
}

// ============================================
// Helper Functions
// ============================================

/**
 * Check if Supabase is initialized
 */
function isSupabaseReady() {
    return supabaseClient !== null;
}

/**
 * Get Supabase client instance
 */
function getSupabaseClient() {
    return supabaseClient;
}

