// Simple Node.js + Express Cloud API for WUNDX System
// This connects User App and Admin App

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(cors());

// In-memory storage (use database in production)
const users = {
    'john_doe': {
        userId: 'user123',
        username: 'john_doe',
        password: 'hashed_password', // Use bcrypt in production
        email: 'john@example.com'
    }
};

const requests = {}; // { requestId: { ...requestData } }

// ==============================================
// USER ENDPOINTS
// ==============================================

// User Login
app.post('/api/user/login', (req, res) => {
    const { data } = req.body;
    
    // In production: decrypt the data
    // const decrypted = decrypt(data, encryptionKey);
    // const { username, password } = JSON.parse(decrypted);
    
    // For demo, accept any login
    console.log('User login attempt:', data);
    
    res.json({
        success: true,
        userId: 'user123',
        username: 'john_doe',
        message: 'Login successful'
    });
});

// Create Program Request
app.post('/api/requests/create', (req, res) => {
    const { data } = req.body;
    
    // In production: decrypt the data
    console.log('New request received:', data);
    
    // For demo, generate a request
    const requestId = Date.now().toString();
    
    requests[requestId] = {
        requestId: requestId,
        programName: 'Program 1',
        username: 'john_doe',
        userId: 'user123',
        status: 'pending',
        timestamp: new Date().toISOString()
    };
    
    console.log('Request created:', requests[requestId]);
    
    res.json({
        success: true,
        requestId: requestId,
        message: 'Request created successfully'
    });
});

// Check Request Status
app.get('/api/requests/status/:requestId', (req, res) => {
    const { requestId } = req.params;
    
    const request = requests[requestId];
    
    if (request) {
        res.json({
            success: true,
            status: request.status,
            requestId: requestId,
            programName: request.programName
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Request not found'
        });
    }
});

// ==============================================
// ADMIN ENDPOINTS
// ==============================================

// Get All Pending Requests
app.get('/api/admin/requests/pending', (req, res) => {
    const pendingRequests = Object.values(requests).filter(
        req => req.status === 'pending'
    );
    
    res.json({
        success: true,
        requests: pendingRequests
    });
});

// Get All Requests
app.get('/api/admin/requests', (req, res) => {
    res.json({
        success: true,
        requests: Object.values(requests)
    });
});

// Approve/Reject Request
app.post('/api/admin/requests/:requestId/approve', (req, res) => {
    const { requestId } = req.params;
    const { approved } = req.body; // true or false
    
    const request = requests[requestId];
    
    if (request) {
        request.status = approved ? 'approved' : 'rejected';
        request.approvedAt = new Date().toISOString();
        
        console.log(`Request ${requestId} ${request.status} by admin`);
        
        res.json({
            success: true,
            message: `Request ${request.status}`,
            request: request
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Request not found'
        });
    }
});

// ==============================================
// HELPER ENDPOINTS
// ==============================================

// Get Server Status
app.get('/api/status', (req, res) => {
    res.json({
        success: true,
        status: 'online',
        timestamp: new Date().toISOString(),
        totalRequests: Object.keys(requests).length
    });
});

// Clear All Requests (for testing)
app.delete('/api/admin/requests/clear', (req, res) => {
    const count = Object.keys(requests).length;
    Object.keys(requests).forEach(key => delete requests[key]);
    
    res.json({
        success: true,
        message: `Cleared ${count} requests`
    });
});

// ==============================================
// START SERVER
// ==============================================

app.listen(PORT, () => {
    console.log('==============================================');
    console.log(`WUNDX Cloud API Server running on port ${PORT}`);
    console.log('==============================================');
    console.log('Endpoints:');
    console.log('  POST   /api/user/login');
    console.log('  POST   /api/requests/create');
    console.log('  GET    /api/requests/status/:requestId');
    console.log('  GET    /api/admin/requests/pending');
    console.log('  GET    /api/admin/requests');
    console.log('  POST   /api/admin/requests/:requestId/approve');
    console.log('  GET    /api/status');
    console.log('  DELETE /api/admin/requests/clear');
    console.log('==============================================');
});

// Error handling
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});
