import React, { useState } from 'react';
import { Truck, Mail, Lock, Eye, EyeOff, User, Phone, Building, MapPin, CheckCircle, AlertCircle } from 'lucide-react';

const LoginPage = () => {
  const [currentTab, setCurrentTab] = useState('login'); // 'login', 'register', 'forgot', 'dashboard', 'booking'
  const [userType, setUserType] = useState('customer'); // 'customer', 'vendor'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [requests, setRequests] = useState([]);
  const [bookingFormData, setBookingFormData] = useState({
    fromLocation: '',
    toLocation: '',
    pickupDate: '',
    preferredTime: 'Morning (6 AM - 12 PM)',
    cargoType: 'General Goods',
    length: '',
    width: '',
    height: '',
    weight: '',
    loadType: 'FCL (Full Container Load)',
    stacking: 'Stackable',
    specialInstructions: '',
    contactPerson: '',
    phoneNumber: '',
    vendorEmail: '',
    vendorWhatsApp: ''
  });

  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    company: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    gstNumber: '',
    panNumber: '',
    termsAccepted: false
  });

  const [forgotData, setForgotData] = useState({
    email: ''
  });

  const handleBookingFormChange = (e) => {
    const { name, value } = e.target;
    setBookingFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLoginChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLoginData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleRegisterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRegisterData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleForgotChange = (e) => {
    const { name, value } = e.target;
    setForgotData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const downloadRequestFile = (format) => {
    // Validate required fields
    if (!bookingFormData.fromLocation || !bookingFormData.toLocation || !bookingFormData.pickupDate) {
      setMessage({ type: 'error', text: 'Please fill in pickup location, delivery location, and pickup date' });
      return;
    }

    const requestNumber = `REQ-${Date.now().toString().slice(-6)}`;
    const requestData = {
      requestNumber: requestNumber,
      fromLocation: bookingFormData.fromLocation,
      toLocation: bookingFormData.toLocation,
      pickupDate: bookingFormData.pickupDate,
      preferredTime: bookingFormData.preferredTime,
      cargoType: bookingFormData.cargoType,
      dimensions: `${bookingFormData.length || 'N/A'} × ${bookingFormData.width || 'N/A'} × ${bookingFormData.height || 'N/A'} ft`,
      weight: bookingFormData.weight ? `${bookingFormData.weight} MT` : 'Not specified',
      loadType: bookingFormData.loadType,
      stacking: bookingFormData.stacking,
      specialInstructions: bookingFormData.specialInstructions || 'None',
      selectedVehicle: selectedVehicle || 'Any suitable vehicle',
      contactPerson: bookingFormData.contactPerson || currentUser?.name || 'Not specified',
      phoneNumber: bookingFormData.phoneNumber || currentUser?.phone || 'Not specified',
      customerEmail: currentUser?.email || 'Not specified',
      vendorEmail: bookingFormData.vendorEmail || 'All vendors',
      vendorWhatsApp: bookingFormData.vendorWhatsApp || 'Not specified',
      generatedDate: new Date().toLocaleString()
    };

    if (format === 'pdf') {
      // Create PDF content
      const pdfContent = `
TRANSPORT VEHICLE REQUIREMENT

Request Number: ${requestData.requestNumber}
Generated Date: ${requestData.generatedDate}

═══════════════════════════════════════════════════════════════

ROUTE INFORMATION:
─────────────────────────────────────────────────────────────
• From (Pickup Location): ${requestData.fromLocation}
• To (Delivery Location): ${requestData.toLocation}
• Pickup Date: ${requestData.pickupDate}
• Preferred Time: ${requestData.preferredTime}

CARGO DETAILS:
─────────────────────────────────────────────────────────────
• Cargo Type: ${requestData.cargoType}
• Dimensions (L×W×H): ${requestData.dimensions}
• Weight: ${requestData.weight}
• Load Type: ${requestData.loadType}
• Stacking: ${requestData.stacking}

VEHICLE PREFERENCE:
─────────────────────────────────────────────────────────────
• Preferred Vehicle: ${requestData.selectedVehicle}

SPECIAL INSTRUCTIONS:
─────────────────────────────────────────────────────────────
${requestData.specialInstructions}

CONTACT INFORMATION:
─────────────────────────────────────────────────────────────
• Contact Person: ${requestData.contactPerson}
• Phone Number: ${requestData.phoneNumber}
• Email: ${requestData.customerEmail}

VENDOR CONTACT (If Specified):
─────────────────────────────────────────────────────────────
• Email: ${requestData.vendorEmail}
• WhatsApp: ${requestData.vendorWhatsApp}

═══════════════════════════════════════════════════════════════

Please send your best quotation for this transport requirement.
Include pickup time, delivery time, total cost, and any additional charges.

Thank you for your service.

Generated by Transport Booking Platform
`;

      // Create and download PDF-style text file
      const blob = new Blob([pdfContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Transport_Request_${requestData.requestNumber}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } else if (format === 'excel') {
      // Create Excel/CSV content
      const csvContent = `Transport Vehicle Requirement - ${requestData.requestNumber}\n\n` +
        `Field,Details\n` +
        `Request Number,${requestData.requestNumber}\n` +
        `Generated Date,${requestData.generatedDate}\n` +
        `\n` +
        `ROUTE INFORMATION,\n` +
        `Pickup Location,${requestData.fromLocation}\n` +
        `Delivery Location,${requestData.toLocation}\n` +
        `Pickup Date,${requestData.pickupDate}\n` +
        `Preferred Time,${requestData.preferredTime}\n` +
        `\n` +
        `CARGO DETAILS,\n` +
        `Cargo Type,${requestData.cargoType}\n` +
        `Dimensions (L×W×H),${requestData.dimensions}\n` +
        `Weight,${requestData.weight}\n` +
        `Load Type,${requestData.loadType}\n` +
        `Stacking,${requestData.stacking}\n` +
        `\n` +
        `VEHICLE & CONTACT,\n` +
        `Preferred Vehicle,${requestData.selectedVehicle}\n` +
        `Special Instructions,"${requestData.specialInstructions}"\n` +
        `Contact Person,${requestData.contactPerson}\n` +
        `Phone Number,${requestData.phoneNumber}\n` +
        `Email,${requestData.customerEmail}\n` +
        `Vendor Email,${requestData.vendorEmail}\n` +
        `Vendor WhatsApp,${requestData.vendorWhatsApp}\n`;

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Transport_Request_${requestData.requestNumber}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    } else if (format === 'word') {
      // Create Word/RTF content
      const wordContent = `{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Times New Roman;}}
\\f0\\fs24 
\\b TRANSPORT VEHICLE REQUIREMENT\\b0\\par
\\par
\\b Request Number:\\b0 ${requestData.requestNumber}\\par
\\b Generated Date:\\b0 ${requestData.generatedDate}\\par
\\par
\\line
\\par
\\b ROUTE INFORMATION:\\b0\\par
\\b Pickup Location:\\b0 ${requestData.fromLocation}\\par
\\b Delivery Location:\\b0 ${requestData.toLocation}\\par
\\b Pickup Date:\\b0 ${requestData.pickupDate}\\par
\\b Preferred Time:\\b0 ${requestData.preferredTime}\\par
\\par
\\b CARGO DETAILS:\\b0\\par
\\b Cargo Type:\\b0 ${requestData.cargoType}\\par
\\b Dimensions:\\b0 ${requestData.dimensions}\\par
\\b Weight:\\b0 ${requestData.weight}\\par
\\b Load Type:\\b0 ${requestData.loadType}\\par
\\b Stacking:\\b0 ${requestData.stacking}\\par
\\par
\\b VEHICLE PREFERENCE:\\b0\\par
\\b Preferred Vehicle:\\b0 ${requestData.selectedVehicle}\\par
\\par
\\b SPECIAL INSTRUCTIONS:\\b0\\par
${requestData.specialInstructions}\\par
\\par
\\b CONTACT INFORMATION:\\b0\\par
\\b Contact Person:\\b0 ${requestData.contactPerson}\\par
\\b Phone Number:\\b0 ${requestData.phoneNumber}\\par
\\b Email:\\b0 ${requestData.customerEmail}\\par
\\par
\\b VENDOR CONTACT:\\b0\\par
\\b Email:\\b0 ${requestData.vendorEmail}\\par
\\b WhatsApp:\\b0 ${requestData.vendorWhatsApp}\\par
\\par
\\line
\\par
Please send your best quotation for this transport requirement.\\par
\\par
Generated by Transport Booking Platform\\par
}`;

      const blob = new Blob([wordContent], { type: 'application/rtf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Transport_Request_${requestData.requestNumber}.rtf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    // Also save to requests table
    const fullRequestData = {
      id: Date.now().toString(),
      requestNumber: requestData.requestNumber,
      fromLocation: requestData.fromLocation,
      toLocation: requestData.toLocation,
      pickupDate: requestData.pickupDate,
      preferredTime: requestData.preferredTime,
      cargoType: requestData.cargoType,
      length: bookingFormData.length || 'N/A',
      width: bookingFormData.width || 'N/A',
      height: bookingFormData.height || 'N/A',
      dimensions: requestData.dimensions,
      weight: requestData.weight,
      loadType: requestData.loadType,
      stacking: requestData.stacking,
      specialInstructions: requestData.specialInstructions,
      selectedVehicle: requestData.selectedVehicle,
      contactPerson: requestData.contactPerson,
      phoneNumber: requestData.phoneNumber,
      customerEmail: requestData.customerEmail,
      vendorEmail: requestData.vendorEmail,
      vendorWhatsApp: requestData.vendorWhatsApp,
      status: 'Downloaded',
      sentDate: new Date().toLocaleString(),
      sentVia: `File Download (${format.toUpperCase()})`,
      responses: 0,
      estimatedDistance: 'Calculating...',
      estimatedCost: 'Pending quotes'
    };

    setRequests(prev => [fullRequestData, ...prev]);
    setMessage({ type: 'success', text: `Request file downloaded successfully as ${format.toUpperCase()}! Also saved to your bookings table.` });
    
    setTimeout(() => {
      setMessage({ type: '', text: '' });
    }, 4000);
  };

  const handleSendRequest = (method, saveToBookings = false) => {
    // Validate required fields
    if (!bookingFormData.fromLocation || !bookingFormData.toLocation || !bookingFormData.pickupDate) {
      setMessage({ type: 'error', text: 'Please fill in pickup location, delivery location, and pickup date' });
      return;
    }

    // Create request object with complete booking data
    const requestNumber = `REQ-${Date.now().toString().slice(-6)}`;
    const requestData = {
      id: Date.now().toString(),
      requestNumber: requestNumber,
      
      // Route Information
      fromLocation: bookingFormData.fromLocation || 'Not specified',
      toLocation: bookingFormData.toLocation || 'Not specified',
      pickupDate: bookingFormData.pickupDate,
      preferredTime: bookingFormData.preferredTime,
      
      // Cargo Information
      cargoType: bookingFormData.cargoType,
      length: bookingFormData.length || 'N/A',
      width: bookingFormData.width || 'N/A', 
      height: bookingFormData.height || 'N/A',
      dimensions: `${bookingFormData.length || 'N/A'} × ${bookingFormData.width || 'N/A'} × ${bookingFormData.height || 'N/A'} ft`,
      weight: bookingFormData.weight ? `${bookingFormData.weight} MT` : 'Not specified',
      loadType: bookingFormData.loadType,
      stacking: bookingFormData.stacking,
      specialInstructions: bookingFormData.specialInstructions || 'None',
      
      // Vehicle Information
      selectedVehicle: selectedVehicle || 'Any suitable vehicle',
      
      // Contact Information
      contactPerson: bookingFormData.contactPerson || currentUser?.name || 'Not specified',
      phoneNumber: bookingFormData.phoneNumber || currentUser?.phone || 'Not specified',
      customerEmail: currentUser?.email || 'Not specified',
      vendorEmail: bookingFormData.vendorEmail || 'All vendors',
      vendorWhatsApp: bookingFormData.vendorWhatsApp || 'Not specified',
      
      // Status Information
      status: 'Sent',
      sentDate: new Date().toLocaleString(),
      sentVia: method === 'email' ? 'Email' : 'WhatsApp',
      responses: 0,
      estimatedDistance: 'Calculating...',
      estimatedCost: 'Pending quotes'
    };

    // Always save to requests for table format
    setRequests(prev => [requestData, ...prev]);

    // Generate requirement text
    const requirement = method === 'email' ? 
      `🚛 TRANSPORT REQUIREMENT

📍 Route: ${requestData.fromLocation} → ${requestData.toLocation}
📅 Date: ${requestData.pickupDate} | Time: ${requestData.preferredTime}

📦 Cargo Details:
• Type: ${requestData.cargoType}
• Dimensions: ${requestData.dimensions}
• Weight: ${requestData.weight}
• Load: ${requestData.loadType}
• Stacking: ${requestData.stacking}

🚚 Vehicle: ${requestData.selectedVehicle}

📝 Special Instructions: ${requestData.specialInstructions}

📱 Contact: ${requestData.contactPerson}
📧 Email: ${requestData.customerEmail}
📞 Phone: ${requestData.phoneNumber}

Request ID: ${requestData.requestNumber}

Please send your best quote for this requirement.` :
      `🚛 *TRANSPORT REQUIREMENT*

📍 *Route:* ${requestData.fromLocation} → ${requestData.toLocation}
📅 *Date:* ${requestData.pickupDate} | *Time:* ${requestData.preferredTime}

📦 *Cargo Details:*
• Type: ${requestData.cargoType}
• Dimensions: ${requestData.dimensions}
• Weight: ${requestData.weight}
• Load: ${requestData.loadType}
• Stacking: ${requestData.stacking}

🚚 *Vehicle:* ${requestData.selectedVehicle}

📝 *Special Instructions:* ${requestData.specialInstructions}

📱 *Contact:* ${requestData.contactPerson}
📧 *Email:* ${requestData.customerEmail}
📞 *Phone:* ${requestData.phoneNumber}

*Request ID:* ${requestData.requestNumber}

Please send your best quote for this requirement.`;

    // Send via selected method
    if (method === 'email') {
      const subject = encodeURIComponent(`Transport Vehicle Requirement - ${requestData.requestNumber}`);
      const body = encodeURIComponent(requirement);
      const emailTo = bookingFormData.vendorEmail ? `mailto:${bookingFormData.vendorEmail}` : 'mailto:';
      window.open(`${emailTo}?subject=${subject}&body=${body}`, '_blank');
    } else {
      const message = encodeURIComponent(requirement);
      const whatsappTo = bookingFormData.vendorWhatsApp ? `https://wa.me/${bookingFormData.vendorWhatsApp.replace(/[^0-9]/g, '')}` : 'https://wa.me/';
      window.open(`${whatsappTo}?text=${message}`, '_blank');
    }

    setMessage({ type: 'success', text: `Request ${requestData.requestNumber} sent successfully via ${method} and saved to your bookings!` });
    
    // Clear success message after 3 seconds
    setTimeout(() => {
      setMessage({ type: '', text: '' });
    }, 3000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    // Basic validation
    if (!loginData.email || !loginData.password) {
      setMessage({ type: 'error', text: 'Please fill in all fields' });
      setIsLoading(false);
      return;
    }

    // Simulate API call
    setTimeout(() => {
      const userData = {
        name: loginData.email.split('@')[0],
        email: loginData.email,
        userType: 'customer',
        loginTime: new Date().toLocaleString()
      };
      setCurrentUser(userData);
      setMessage({ type: 'success', text: 'Login successful! Redirecting to dashboard...' });
      setIsLoading(false);
      
      // Redirect to dashboard
      setTimeout(() => {
        setCurrentTab('dashboard');
        setMessage({ type: '', text: '' });
      }, 1500);
    }, 2000);
  };

  const handleSearchVehicles = async (e) => {
    e.preventDefault();
    setIsSearching(true);
    setMessage({ type: '', text: '' });

    // Simulate API call to search for available vehicles
    setTimeout(() => {
      const mockResults = [
        {
          id: 1,
          vehicleType: selectedVehicle || 'Tata 407',
          capacity: '2500kg',
          driver: 'Rajesh Kumar',
          rating: 4.8,
          price: '₹16/km',
          estimatedCost: '₹2,400',
          distance: '150km',
          availability: 'Available Now',
          phone: '+91 98765 43210',
          experience: '8 years',
          vehicleNumber: 'TN 01 AB 1234',
          features: ['GPS Tracking', 'Insurance Coverage', 'On-time Guarantee']
        },
        {
          id: 2,
          vehicleType: 'Ashok Leyland Dost',
          capacity: '1500kg',
          driver: 'Suresh Babu',
          rating: 4.6,
          price: '₹14/km',
          estimatedCost: '₹2,100',
          distance: '150km',
          availability: 'Available in 2 hours',
          phone: '+91 87654 32109',
          experience: '5 years',
          vehicleNumber: 'TN 02 CD 5678',
          features: ['Insurance Coverage', 'Verified Driver']
        },
        {
          id: 3,
          vehicleType: 'Mahindra Bolero Pickup',
          capacity: '1000kg',
          driver: 'Vikram Singh',
          rating: 4.9,
          price: '₹12/km',
          estimatedCost: '₹1,800',
          distance: '150km',
          availability: 'Available Now',
          phone: '+91 76543 21098',
          experience: '12 years',
          vehicleNumber: 'TN 03 EF 9012',
          features: ['GPS Tracking', 'Insurance Coverage', 'Premium Service', 'Loading Help']
        }
      ];
      
      setSearchResults(mockResults);
      setShowResults(true);
      setIsSearching(false);
      setMessage({ type: 'success', text: `Found ${mockResults.length} available vehicles for your route!` });
    }, 2000);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    // Basic validation
    if (!registerData.name || !registerData.email || !registerData.password || !registerData.phone) {
      setMessage({ type: 'error', text: 'Please fill in all required fields' });
      setIsLoading(false);
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      setIsLoading(false);
      return;
    }

    if (!registerData.termsAccepted) {
      setMessage({ type: 'error', text: 'Please accept the terms and conditions' });
      setIsLoading(false);
      return;
    }

    // Simulate API call
    setTimeout(() => {
      const userData = {
        name: registerData.name,
        email: registerData.email,
        phone: registerData.phone,
        userType: userType,
        company: registerData.company,
        registrationTime: new Date().toLocaleString()
      };
      setCurrentUser(userData);
      setMessage({ type: 'success', text: 'Registration successful! Redirecting to dashboard...' });
      setIsLoading(false);
      
      // Redirect to dashboard after successful registration
      setTimeout(() => {
        setCurrentTab('dashboard');
        setMessage({ type: '', text: '' });
      }, 1500);
    }, 2000);
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    if (!forgotData.email) {
      setMessage({ type: 'error', text: 'Please enter your email address' });
      setIsLoading(false);
      return;
    }

    // Simulate API call
    setTimeout(() => {
      setMessage({ type: 'success', text: 'Password reset link sent to your email!' });
      setIsLoading(false);
      
      setTimeout(() => {
        setCurrentTab('login');
      }, 2000);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-300 via-rose-400 to-cyan-400 flex items-center justify-center p-4">
      {currentTab === 'requests' ? (
        // My Requests Component
        <div className="w-full max-w-7xl">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Requests Header */}
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-white/20 p-3 rounded-full">
                    <Mail className="h-8 w-8" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">My Transport Requests</h1>
                    <p className="text-purple-100">Track all your sent requests and responses</p>
                  </div>
                </div>
                <button
                  onClick={() => setCurrentTab('dashboard')}
                  className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
                >
                  ← Back to Dashboard
                </button>
              </div>
            </div>

            {/* Requests Content */}
            <div className="p-6">
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{requests.length}</div>
                  <div className="text-sm text-blue-800">Total Requests</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{requests.filter(r => r.status === 'Sent').length}</div>
                  <div className="text-sm text-green-800">Active Requests</div>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{requests.reduce((sum, r) => sum + r.responses, 0)}</div>
                  <div className="text-sm text-orange-800">Total Responses</div>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{requests.filter(r => new Date(r.sentDate).toDateString() === new Date().toDateString()).length}</div>
                  <div className="text-sm text-purple-800">Today's Requests</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Request History</h2>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setCurrentTab('booking')}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                  >
                    <Truck className="h-4 w-4 mr-2" />
                    New Request
                  </button>
                  <button className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors">
                    Export Data
                  </button>
                </div>
              </div>

              {/* Requests Table */}
              {requests.length === 0 ? (
                <div className="text-center py-12">
                  <Mail className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-gray-500 mb-2">No Requests Yet</h3>
                  <p className="text-gray-400 mb-6">You haven't sent any transport requests yet. Start by creating your first request!</p>
                  <button
                    onClick={() => setCurrentTab('booking')}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors inline-flex items-center"
                  >
                    <Truck className="h-5 w-5 mr-2" />
                    Create First Request
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-lg border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request Details</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Route</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cargo Info</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {requests.map((request) => (
                          <tr key={request.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div>
                                <div className="text-sm font-medium text-gray-900">#{request.requestNumber}</div>
                                <div className="text-sm text-gray-500">{request.sentDate}</div>
                                <div className="text-xs text-blue-600 flex items-center mt-1">
                                  {request.sentVia === 'Email' ? <Mail className="h-3 w-3 mr-1" /> : <Phone className="h-3 w-3 mr-1" />}
                                  Sent via {request.sentVia}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm">
                                <div className="font-medium text-gray-900 truncate max-w-32" title={request.fromLocation}>
                                  📍 {request.fromLocation}
                                </div>
                                <div className="text-gray-500 truncate max-w-32" title={request.toLocation}>
                                  🏁 {request.toLocation}
                                </div>
                                <div className="text-xs text-gray-400 mt-1">
                                  📅 {request.pickupDate}
                                </div>
                                <div className="text-xs text-blue-600">
                                  🕐 {request.preferredTime}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm">
                                <div className="font-medium text-gray-900">{request.cargoType}</div>
                                <div className="text-gray-500">{request.dimensions}</div>
                                <div className="text-gray-500">{request.weight}</div>
                                <div className="text-xs text-gray-400">{request.loadType}</div>
                                {request.stacking && (
                                  <div className="text-xs text-green-600">{request.stacking}</div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 max-w-32 truncate" title={request.selectedVehicle}>
                                {request.selectedVehicle}
                              </div>
                              {request.estimatedDistance && (
                                <div className="text-xs text-blue-600">{request.estimatedDistance}</div>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm">
                                <div className="font-medium text-gray-900">{request.contactPerson}</div>
                                <div className="text-gray-500 text-xs">{request.phoneNumber}</div>
                                <div className="text-blue-600 text-xs truncate max-w-24" title={request.customerEmail}>
                                  📧 {request.customerEmail}
                                </div>
                                {request.vendorEmail !== 'All vendors' && (
                                  <div className="text-green-600 text-xs truncate max-w-24" title={request.vendorEmail}>
                                    🎯 {request.vendorEmail}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div>
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  request.status === 'Sent' ? 'bg-green-100 text-green-800' :
                                  request.status === 'Responded' ? 'bg-blue-100 text-blue-800' :
                                  request.status === 'Confirmed' ? 'bg-purple-100 text-purple-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {request.status}
                                </span>
                                <div className="text-xs text-gray-500 mt-1">
                                  {request.responses} responses
                                </div>
                                {request.estimatedCost && (
                                  <div className="text-xs text-orange-600 font-medium mt-1">
                                    {request.estimatedCost}
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col space-y-1">
                                <button className="text-blue-600 hover:text-blue-800 text-sm text-left">
                                  📋 View Details
                                </button>
                                <button 
                                  onClick={() => handleSendRequest(request.sentVia === 'Email' ? 'email' : 'whatsapp')}
                                  className="text-green-600 hover:text-green-800 text-sm text-left"
                                >
                                  📤 Resend
                                </button>
                                <button className="text-orange-600 hover:text-orange-800 text-sm text-left">
                                  ✏️ Edit
                                </button>
                                <button className="text-red-600 hover:text-red-800 text-sm text-left">
                                  🗑️ Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              {requests.length > 0 && (
                <div className="mt-6 bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-800 mb-3">Quick Actions</h3>
                  <div className="flex flex-wrap gap-3">
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                      Follow Up All Pending
                    </button>
                    <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                      Send to More Vendors
                    </button>
                    <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                      Generate Report
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : currentTab === 'booking' ? (
        // Booking Interface
        <div className="w-full max-w-4xl">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Booking Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-white/20 p-3 rounded-full">
                    <Truck className="h-8 w-8" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">Book Transport</h1>
                    <p className="text-blue-100">Find and book the perfect vehicle for your shipment</p>
                  </div>
                </div>
                <button
                  onClick={() => setCurrentTab('dashboard')}
                  className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
                >
                  ← Back to Dashboard
                </button>
              </div>
            </div>

            {/* Booking Form */}
            <div className="p-6">
              <form className="space-y-6">
                {/* Route Information */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Route Information
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">From (Pickup Location)</label>
                        <input
                          type="text"
                          name="fromLocation"
                          value={bookingFormData.fromLocation}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter pickup address"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">To (Delivery Location)</label>
                        <input
                          type="text"
                          name="toLocation"
                          value={bookingFormData.toLocation}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter delivery address"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Pickup Date</label>
                        <input
                          type="date"
                          name="pickupDate"
                          value={bookingFormData.pickupDate}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Time</label>
                        <select 
                          name="preferredTime"
                          value={bookingFormData.preferredTime}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="Morning (6 AM - 12 PM)">Morning (6 AM - 12 PM)</option>
                          <option value="Afternoon (12 PM - 6 PM)">Afternoon (12 PM - 6 PM)</option>
                          <option value="Evening (6 PM - 10 PM)">Evening (6 PM - 10 PM)</option>
                          <option value="Flexible">Flexible</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cargo Information */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <Building className="h-5 w-5 mr-2" />
                    Cargo Information
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Cargo Type</label>
                      <select 
                        name="cargoType"
                        value={bookingFormData.cargoType}
                        onChange={handleBookingFormChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option>General Goods</option>
                        <option>Electronics</option>
                        <option>Furniture</option>
                        <option>Food Items</option>
                        <option>Fragile Items</option>
                        <option>Hazardous Materials</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Length (ft)</label>
                        <input
                          type="number"
                          step="0.1"
                          name="length"
                          value={bookingFormData.length}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter length"
                          min="0.1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Width (ft)</label>
                        <input
                          type="number"
                          step="0.1"
                          name="width"
                          value={bookingFormData.width}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter width"
                          min="0.1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Height (ft)</label>
                        <input
                          type="number"
                          step="0.1"
                          name="height"
                          value={bookingFormData.height}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter height"
                          min="0.1"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Weight (MT)</label>
                        <input
                          type="number"
                          step="0.1"
                          name="weight"
                          value={bookingFormData.weight}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter weight"
                          min="0.1"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Load Type</label>
                        <select 
                          name="loadType"
                          value={bookingFormData.loadType}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option>FCL (Full Container Load)</option>
                          <option>LCL (Less than Container Load)</option>
                          <option>FTL (Full Truck Load)</option>
                          <option>LTL (Less than Truck Load)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Stacking</label>
                        <select 
                          name="stacking"
                          value={bookingFormData.stacking}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="Stackable">Stackable</option>
                          <option value="Non-Stackable">Non-Stackable</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Special Instructions</label>
                      <textarea
                        name="specialInstructions"
                        value={bookingFormData.specialInstructions}
                        onChange={handleBookingFormChange}
                        rows="3"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Any special handling requirements, delivery instructions, etc."
                      />
                    </div>
                  </div>
                </div>

                {/* Vehicle Preference */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <Truck className="h-5 w-5 mr-2" />
                    Vehicle Preference
                  </h3>
                  
                  {/* Quick Select Dropdown */}
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Quick Select Vehicle</label>
                    <select 
                      value={selectedVehicle}
                      onChange={(e) => setSelectedVehicle(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                    >
                      <option value="">Choose a prepared vehicle option...</option>
                      
                      <optgroup label="📦 Container Vehicles">
                        <option value="20-HB-2A">20/HB/2A - 20ft High Bed 2 Axle | ₹25-35/km | Standard container transport</option>
                        <option value="40-foot-container">40 FOOT CONTAINER - Standard 40ft container | ₹35-50/km | Full container load</option>
                        <option value="40-HB-2A">40/HB/2A - 40ft High Bed 2 Axle | ₹30-45/km | Medium container transport</option>
                        <option value="40-HB-3A">40/HB/3A - 40ft High Bed 3 Axle | ₹35-50/km | Heavy container transport</option>
                        <option value="40-LB-2A">40/LB/2A - 40ft Low Bed 2 Axle | ₹32-47/km | Low height cargo</option>
                        <option value="40-LB-F-16">40/LB/F/16 - 40ft Low Bed Fixed 16 Wheeler | ₹40-55/km | Heavy duty low bed</option>
                      </optgroup>

                      <optgroup label="🚛 50ft Vehicles">
                        <option value="50-HB-3A">50/HB/3A - 50ft High Bed 3 Axle | ₹45-60/km | Extended high bed transport</option>
                        <option value="50-LB-F-16">50/LB/F/16 - 50ft Low Bed Fixed 16 Wheeler | ₹50-65/km | Extended heavy duty</option>
                      </optgroup>

                      <optgroup label="🚚 60ft Vehicles">
                        <option value="60-HB-3A">60/HB/3A - 60ft High Bed 3 Axle | ₹55-70/km | Large cargo transport</option>
                        <option value="60-LB-5A">60/LB/5A - 60ft Low Bed 5 Axle | ₹60-75/km | Super heavy transport</option>
                        <option value="60-LB-F-16">60/LB/F/16 - 60ft Low Bed Fixed 16 Wheeler | ₹58-73/km | Heavy machinery transport</option>
                      </optgroup>

                      <optgroup label="🚜 65-70ft Vehicles">
                        <option value="65-LB-5A">65/LB/5A - 65ft Low Bed 5 Axle | ₹65-80/km | Extra large transport</option>
                        <option value="70-HB-4A">70/HB/4A - 70ft High Bed 4 Axle | ₹70-85/km | Maximum length high bed</option>
                        <option value="70-LB-4A">70/LB/4A - 70ft Low Bed 4 Axle | ₹68-83/km | Maximum length low bed</option>
                        <option value="70-LB-5A">70/LB/5A - 70ft Low Bed 5 Axle | ₹72-87/km | Ultra heavy transport</option>
                      </optgroup>

                      <optgroup label="🚛 80-90ft Vehicles">
                        <option value="80-HB-4A">80/HB/4A - 80ft High Bed 4 Axle | ₹80-95/km | Oversized high bed</option>
                        <option value="80-LB-4A">80/LB/4A - 80ft Low Bed 4 Axle | ₹78-93/km | Oversized low bed</option>
                        <option value="80-LB-5A">80/LB/5A - 80ft Low Bed 5 Axle | ₹82-97/km | Super oversized transport</option>
                        <option value="90-HB-4A">90/HB/4A - 90ft High Bed 4 Axle | ₹90-105/km | Maximum oversized transport</option>
                      </optgroup>

                      <optgroup label="🔧 Specialized Vehicles">
                        <option value="EXT-3-AXLE">EXT 3 AXLE - Extendable 3 Axle Trailer | ₹45-60/km | Variable length cargo</option>
                        <option value="EXT-4-AXLE">EXT 4 AXLE - Extendable 4 Axle Trailer | ₹55-70/km | Heavy extendable transport</option>
                        <option value="HYD-6">HYD 6 - 6 Wheeler Hydraulic Trailer | ₹35-50/km | Hydraulic loading system</option>
                        <option value="HYD-8">HYD 8 - 8 Wheeler Hydraulic Trailer | ₹40-55/km | Medium hydraulic transport</option>
                        <option value="HYD-10">HYD 10 - 10 Wheeler Hydraulic Trailer | ₹45-60/km | Heavy hydraulic transport</option>
                        <option value="HYD-12">HYD 12 - 12 Wheeler Hydraulic Trailer | ₹50-65/km | Super heavy hydraulic</option>
                        <option value="MOVER">MOVER - Equipment Mover | ₹60-80/km | Heavy machinery relocation</option>
                        <option value="PULLER">PULLER - Prime Mover/Puller | ₹40-55/km | Trailer pulling unit</option>
                        <option value="32-FT">32 FT - 32 Foot Fixed Truck | ₹30-45/km | Standard 32ft transport</option>
                      </optgroup>

                      <optgroup label="🚐 Standard Commercial Vehicles">
                        <option value="LCV-5MT">LCV-5MT - Light Commercial Vehicle 5MT | ₹15-25/km | 5 ton capacity</option>
                        <option value="TAURUS-16MT">TAURUS-16MT - Taurus 16 Metric Ton | ₹25-40/km | 16 ton heavy transport</option>
                        <option value="TAURUS-21MT">TAURUS-21MT - Taurus 21 Metric Ton | ₹30-45/km | 21 ton capacity</option>
                        <option value="SLBT-20MT">SLBT-20MT - Single Line Body Truck 20MT | ₹28-43/km | 20 ton single body</option>
                        <option value="LBT-20MT">LBT-20MT - Large Body Truck 20MT | ₹28-43/km | 20 ton large body</option>
                      </optgroup>
                    </select>
                    {selectedVehicle && (
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <p className="text-sm text-blue-800">
                          <span className="font-medium">Selected:</span> {selectedVehicle.split(' - ')[0]}
                        </p>
                        <p className="text-sm text-blue-600 mt-1">
                          {selectedVehicle.split(' - ').slice(1).join(' - ')}
                        </p>
                      </div>
                    )}
                  </div>


                </div>

                {/* Contact Information */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Contact Information
                  </h3>
                  
                  {/* Customer Contact Information */}
                  <div className="mb-6">
                    <h4 className="text-md font-medium text-gray-700 mb-3 flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      Your Contact Details
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Contact Person</label>
                        <input
                          type="text"
                          name="contactPerson"
                          value={bookingFormData.contactPerson}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter contact person name"
                          defaultValue={currentUser?.name}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                        <input
                          type="tel"
                          name="phoneNumber"
                          value={bookingFormData.phoneNumber}
                          onChange={handleBookingFormChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter phone number"
                          defaultValue={currentUser?.phone}
                        />
                      </div>
                    </div>
                  </div>


                </div>

                {/* Action Buttons */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setCurrentTab('dashboard')}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Back to Dashboard
                  </button>
                </div>

                {/* Download & Send Options */}
                <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <Mail className="h-5 w-5 mr-2" />
                    Share Your Transport Requirement
                  </h3>
                  <p className="text-gray-700 text-sm mb-6">
                    Send your transport requirements to vendors instantly or download as a file to share manually
                  </p>
                  
                  {/* Send Options */}
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-800 mb-2 flex items-center">
                      📤 <span className="ml-2">Send Instantly</span>
                    </h4>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors font-medium flex items-center text-sm"
                        onClick={() => handleSendRequest('email')}
                      >
                        <Mail className="h-4 w-4 mr-1" />
                        Send via Email
                      </button>
                      <button
                        type="button"
                        className="bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors font-medium flex items-center text-sm"
                        onClick={() => handleSendRequest('whatsapp')}
                      >
                        <Phone className="h-4 w-4 mr-1" />
                        Send via WhatsApp
                      </button>
                    </div>
                  </div>

                  {/* Download Options */}
                  <div className="mb-4">
                    <h4 className="font-medium text-gray-800 mb-2 flex items-center">
                      📥 <span className="ml-2">Download as File</span>
                    </h4>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded-lg transition-colors font-medium flex items-center text-sm"
                        onClick={() => downloadRequestFile('pdf')}
                      >
                        📄 PDF
                      </button>
                      <button
                        type="button"
                        className="bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-lg transition-colors font-medium flex items-center text-sm"
                        onClick={() => downloadRequestFile('excel')}
                      >
                        📊 Excel
                      </button>
                      <button
                        type="button"
                        className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg transition-colors font-medium flex items-center text-sm"
                        onClick={() => downloadRequestFile('word')}
                      >
                        📝 Word
                      </button>
                    </div>
                  </div>

                  {/* Navigation Options */}
                  <div className="border-t pt-4">
                    <h4 className="font-medium text-gray-800 mb-2 flex items-center">
                      🔄 <span className="ml-2">Manage Requests</span>
                    </h4>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setCurrentTab('requests')}
                        className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition-colors font-medium flex items-center text-sm"
                      >
                        📊 View My Bookings Table
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrentTab('dashboard')}
                        className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors font-medium flex items-center text-sm"
                      >
                        🏠 Back to Dashboard
                      </button>
                    </div>
                  </div>

                  {/* Help Text */}
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-medium text-blue-800 mb-2">📋 What each option does:</h4>
                    <div className="text-sm text-blue-700 space-y-1">
                      <p>✉️ <strong>Email/WhatsApp:</strong> Opens your default app to send directly to vendors</p>
                      <p>📄 <strong>PDF Download:</strong> Professional formatted document for printing/sharing</p>
                      <p>📊 <strong>Excel Download:</strong> Spreadsheet format for data analysis and record-keeping</p>
                      <p>📝 <strong>Word Download:</strong> Editable document format for customization</p>
                      <p>💾 <strong>All options:</strong> Automatically save to your bookings table for tracking</p>
                    </div>
                  </div>
                </div>

                {/* Search Results */}
                {showResults && searchResults.length > 0 && (
                  <div className="mt-8 bg-white border-t-4 border-green-500 rounded-xl overflow-hidden">
                    <div className="bg-green-50 p-4">
                      <h3 className="text-lg font-semibold text-green-800 flex items-center">
                        <CheckCircle className="h-5 w-5 mr-2" />
                        Available Vehicles Found
                      </h3>
                      <p className="text-green-700 text-sm mt-1">Choose the best option for your shipment</p>
                    </div>
                    
                    <div className="p-6 space-y-4">
                      {searchResults.map((vehicle) => (
                        <div key={vehicle.id} className="border border-gray-200 rounded-lg p-6 hover:border-blue-300 hover:bg-blue-50 transition-colors">
                          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                            {/* Vehicle Info */}
                            <div className="flex-1">
                              <div className="flex items-center mb-2">
                                <h4 className="text-lg font-semibold text-gray-800 mr-3">{vehicle.vehicleType}</h4>
                                <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                                  {vehicle.availability}
                                </span>
                              </div>
                              
                              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                                <div>
                                  <span className="font-medium">Capacity:</span> {vehicle.capacity}
                                </div>
                                <div>
                                  <span className="font-medium">Driver:</span> {vehicle.driver}
                                </div>
                                <div>
                                  <span className="font-medium">Experience:</span> {vehicle.experience}
                                </div>
                                <div>
                                  <span className="font-medium">Vehicle No:</span> {vehicle.vehicleNumber}
                                </div>
                              </div>

                              {/* Features */}
                              <div className="flex flex-wrap gap-2 mb-3">
                                {vehicle.features.map((feature, idx) => (
                                  <span key={idx} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                    {feature}
                                  </span>
                                ))}
                              </div>

                              {/* Rating and Contact */}
                              <div className="flex items-center space-x-4 text-sm">
                                <div className="flex items-center">
                                  <span className="text-yellow-500 mr-1">⭐</span>
                                  <span className="font-medium">{vehicle.rating}</span>
                                </div>
                                <div className="flex items-center text-gray-600">
                                  <Phone className="h-4 w-4 mr-1" />
                                  <span>{vehicle.phone}</span>
                                </div>
                              </div>
                            </div>

                            {/* Pricing and Action */}
                            <div className="mt-4 lg:mt-0 lg:ml-6 lg:text-right">
                              <div className="mb-2">
                                <div className="text-2xl font-bold text-blue-600">{vehicle.price}</div>
                                <div className="text-sm text-gray-600">per kilometer</div>
                              </div>
                              <div className="mb-3">
                                <div className="text-lg font-semibold text-gray-800">{vehicle.estimatedCost}</div>
                                <div className="text-sm text-gray-600">Total for {vehicle.distance}</div>
                              </div>
                              <div className="space-y-2">
                                <button className="w-full lg:w-auto bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors font-medium">
                                  Book Now
                                </button>
                                <button className="w-full lg:w-auto border border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-2 rounded-lg transition-colors">
                                  Call Driver
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Search Again */}
                    <div className="bg-gray-50 p-4 border-t">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-600">Not satisfied with the results?</p>
                        <button 
                          onClick={() => {
                            setShowResults(false);
                            setSearchResults([]);
                            setMessage({ type: '', text: '' });
                          }}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Modify Search
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      ) : currentTab === 'dashboard' ? (
        // Dashboard Component
        <div className="w-full max-w-6xl">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Dashboard Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-white/20 p-3 rounded-full">
                    <Truck className="h-8 w-8" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold">Transport Booking Dashboard</h1>
                    <p className="text-blue-100">Welcome back, {currentUser?.name}!</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setCurrentTab('login');
                    setCurrentUser(null);
                    setLoginData({ email: '', password: '', rememberMe: false });
                    setRegisterData({
                      name: '', email: '', phone: '', password: '', confirmPassword: '',
                      company: '', address: '', city: '', state: '', pincode: '',
                      gstNumber: '', panNumber: '', termsAccepted: false
                    });
                  }}
                  className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>

            {/* Dashboard Content */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* User Info Card */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl">
                  <div className="flex items-center mb-4">
                    <User className="h-6 w-6 text-blue-600 mr-2" />
                    <h3 className="text-lg font-semibold text-blue-800">Profile Info</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Name:</span> {currentUser?.name}</p>
                    <p><span className="font-medium">Email:</span> {currentUser?.email}</p>
                    <p><span className="font-medium">Type:</span> {currentUser?.userType === 'vendor' ? 'Transport Vendor' : 'Customer'}</p>
                    {currentUser?.phone && <p><span className="font-medium">Phone:</span> {currentUser.phone}</p>}
                    {currentUser?.company && <p><span className="font-medium">Company:</span> {currentUser.company}</p>}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl">
                  <div className="flex items-center mb-4">
                    <CheckCircle className="h-6 w-6 text-green-600 mr-2" />
                    <h3 className="text-lg font-semibold text-green-800">Quick Stats</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Total Bookings:</span> 0</p>
                    <p><span className="font-medium">Active Trips:</span> 0</p>
                    <p><span className="font-medium">Completed:</span> 0</p>
                    <p><span className="font-medium">Member Since:</span> Today</p>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl">
                  <div className="flex items-center mb-4">
                    <AlertCircle className="h-6 w-6 text-purple-600 mr-2" />
                    <h3 className="text-lg font-semibold text-purple-800">Recent Activity</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p className="text-purple-700">Account created successfully</p>
                    <p className="text-purple-700">Profile setup completed</p>
                    <p className="text-purple-700">Welcome email sent</p>
                    <p className="text-gray-500">No bookings yet</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {currentUser?.userType === 'customer' ? (
                  <>
                    <button 
                      onClick={() => setCurrentTab('booking')}
                      className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl transition-colors flex items-center justify-center space-x-2"
                    >
                      <Truck className="h-5 w-5" />
                      <span>Book Transport</span>
                    </button>
                    <button className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-xl transition-colors flex items-center justify-center space-x-2">
                      <MapPin className="h-5 w-5" />
                      <span>Track Shipment</span>
                    </button>
                    <button className="bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-xl transition-colors flex items-center justify-center space-x-2">
                      <User className="h-5 w-5" />
                      <span>My Bookings</span>
                    </button>
                    <button className="bg-orange-600 hover:bg-orange-700 text-white p-4 rounded-xl transition-colors flex items-center justify-center space-x-2">
                      <Phone className="h-5 w-5" />
                      <span>Support</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl transition-colors flex items-center justify-center space-x-2">
                      <Truck className="h-5 w-5" />
                      <span>Add Vehicle</span>
                    </button>
                    <button className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-xl transition-colors flex items-center justify-center space-x-2">
                      <Building className="h-5 w-5" />
                      <span>Manage Fleet</span>
                    </button>
                    <button className="bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-xl transition-colors flex items-center justify-center space-x-2">
                      <User className="h-5 w-5" />
                      <span>View Bookings</span>
                    </button>
                    <button className="bg-orange-600 hover:bg-orange-700 text-white p-4 rounded-xl transition-colors flex items-center justify-center space-x-2">
                      <Phone className="h-5 w-5" />
                      <span>Customer Support</span>
                    </button>
                  </>
                )}
              </div>

              {/* Welcome Message */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border-l-4 border-blue-500">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  🎉 Welcome to Transport Booking Platform!
                </h3>
                <p className="text-gray-600 mb-4">
                  {currentUser?.userType === 'customer' 
                    ? "You're all set to start booking transport services. Browse available vehicles, compare prices, and book your next shipment with ease."
                    : "Your vendor account is ready! Start by adding your vehicles to the fleet and begin receiving booking requests from customers."
                  }
                </p>
                <div className="flex items-center space-x-4">
                  <button 
                    onClick={() => setCurrentTab('booking')}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                  >
                    {currentUser?.userType === 'customer' ? 'Start Booking' : 'Add First Vehicle'}
                  </button>
                  <button className="text-blue-600 hover:text-blue-800 px-6 py-2 rounded-lg border border-blue-600 hover:bg-blue-50 transition-colors">
                    View Tutorial
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Login/Register Form (existing code)
        <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-white p-3 rounded-full shadow-lg">
              <Truck className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Transport Booking</h1>
          <p className="text-white/80">Connect with vendors, book vehicles</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Tab Navigation */}
          <div className="flex bg-gray-50 border-b">
            <button
              onClick={() => {
                setCurrentTab('login');
                setMessage({ type: '', text: '' });
              }}
              className={`flex-1 py-4 px-6 text-sm font-medium transition-colors ${
                currentTab === 'login'
                  ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => {
                setCurrentTab('register');
                setMessage({ type: '', text: '' });
              }}
              className={`flex-1 py-4 px-6 text-sm font-medium transition-colors ${
                currentTab === 'register'
                  ? 'bg-white text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }`}
            >
              Register
            </button>
          </div>

          {/* Message Display */}
          {message.text && (
            <div className={`p-4 ${
              message.type === 'error' ? 'bg-red-50 border-l-4 border-red-500' :
              message.type === 'success' ? 'bg-green-50 border-l-4 border-green-500' :
              'bg-blue-50 border-l-4 border-blue-500'
            }`}>
              <div className="flex items-center">
                {message.type === 'error' && <AlertCircle className="h-5 w-5 text-red-500 mr-2" />}
                {message.type === 'success' && <CheckCircle className="h-5 w-5 text-green-500 mr-2" />}
                <p className={`text-sm ${
                  message.type === 'error' ? 'text-red-700' :
                  message.type === 'success' ? 'text-green-700' :
                  'text-blue-700'
                }`}>
                  {message.text}
                </p>
              </div>
            </div>
          )}

          {/* Login Form */}
          {currentTab === 'login' && (
                          <div className="p-6 space-y-6">
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Mail className="h-4 w-4 mr-2" />
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={loginData.email}
                  onChange={handleLoginChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Lock className="h-4 w-4 mr-2" />
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    className="w-full p-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={loginData.rememberMe}
                    onChange={handleLoginChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-600">Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentTab('forgot');
                    setMessage({ type: '', text: '' });
                  }}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="button"
                onClick={handleLogin}
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  'Sign In'
                )}
              </button>
            </div>
          )}

          {/* Register Form */}
          {currentTab === 'register' && (
            <div className="p-6">
              {/* User Type Selection */}
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-3 block">Register as:</label>
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setUserType('customer')}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                      userType === 'customer'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setUserType('vendor')}
                    className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                      userType === 'vendor'
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    }`}
                  >
                    Vendor/Transport Company
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {/* Basic Information */}
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                      <User className="h-4 w-4 mr-2" />
                      {userType === 'vendor' ? 'Contact Person Name' : 'Full Name'} *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={registerData.name}
                      onChange={handleRegisterChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder={userType === 'vendor' ? 'Enter contact person name' : 'Enter your full name'}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                        <Mail className="h-4 w-4 mr-2" />
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={registerData.email}
                        onChange={handleRegisterChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter email"
                        required
                      />
                    </div>

                    <div>
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                        <Phone className="h-4 w-4 mr-2" />
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={registerData.phone}
                        onChange={handleRegisterChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter phone"
                        required
                      />
                    </div>
                  </div>

                  {userType === 'vendor' && (
                    <div>
                      <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                        <Building className="h-4 w-4 mr-2" />
                        Company/Business Name
                      </label>
                      <input
                        type="text"
                        name="company"
                        value={registerData.company}
                        onChange={handleRegisterChange}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Enter company name"
                      />
                    </div>
                  )}

                  {/* Address Section */}
                  <div className="border-t pt-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Address Information</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                          <MapPin className="h-4 w-4 mr-2" />
                          Address
                        </label>
                        <textarea
                          name="address"
                          value={registerData.address}
                          onChange={handleRegisterChange}
                          rows="2"
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter full address"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">City</label>
                          <input
                            type="text"
                            name="city"
                            value={registerData.city}
                            onChange={handleRegisterChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="City"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">State</label>
                          <input
                            type="text"
                            name="state"
                            value={registerData.state}
                            onChange={handleRegisterChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="State"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">PIN Code</label>
                          <input
                            type="text"
                            name="pincode"
                            value={registerData.pincode}
                            onChange={handleRegisterChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="PIN"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Business Information for Vendors */}
                  {userType === 'vendor' && (
                    <div className="border-t pt-4">
                      <h3 className="text-sm font-medium text-gray-700 mb-3">Business Information</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">GST Number</label>
                          <input
                            type="text"
                            name="gstNumber"
                            value={registerData.gstNumber}
                            onChange={handleRegisterChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter GST number"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-gray-700 mb-2 block">PAN Number</label>
                          <input
                            type="text"
                            name="panNumber"
                            value={registerData.panNumber}
                            onChange={handleRegisterChange}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter PAN number"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Password Section */}
                  <div className="border-t pt-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Set Password</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Password *</label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={registerData.password}
                            onChange={handleRegisterChange}
                            className="w-full p-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Confirm Password *</label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            value={registerData.confirmPassword}
                            onChange={handleRegisterChange}
                            className="w-full p-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Confirm password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Terms and Conditions */}
                  <div className="flex items-start pt-4">
                    <input
                      type="checkbox"
                      name="termsAccepted"
                      checked={registerData.termsAccepted}
                      onChange={handleRegisterChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                      required
                    />
                    <span className="ml-2 text-sm text-gray-600">
                      I agree to the <button type="button" className="text-blue-600 hover:text-blue-800">Terms of Service</button> and <button type="button" className="text-blue-600 hover:text-blue-800">Privacy Policy</button>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRegister}
                  disabled={isLoading}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
                >
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  ) : (
                    `Create ${userType === 'vendor' ? 'Vendor' : 'Customer'} Account`
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Forgot Password Form */}
          {currentTab === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="p-6 space-y-6">
              <div className="text-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Reset Your Password</h3>
                <p className="text-sm text-gray-600">Enter your email address and we'll send you a link to reset your password.</p>
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Mail className="h-4 w-4 mr-2" />
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={forgotData.email}
                  onChange={handleForgotChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                  'Send Reset Link'
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentTab('login');
                  setMessage({ type: '', text: '' });
                }}
                className="w-full text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Back to Login
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-white/80 text-sm">
            © 2024 Transport Booking. All rights reserved.
          </p>
        </div>
              </div>
      )}
    </div>
  );
};

export default LoginPage;