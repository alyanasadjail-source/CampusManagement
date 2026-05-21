# Campus Event Management System

A comprehensive, responsive campus event management system built with HTML, CSS, and JavaScript. This system provides a complete frontend solution for managing campus events without requiring any backend infrastructure.

## Features

### Core Functionality
- **Event Management**: Create, view, and manage campus events
- **User Registration**: Students can register for events with capacity limits
- **QR Code System**: Generate QR codes for events and simulate scanning for attendance
- **Announcements**: System-wide announcements with priority levels
- **Feedback System**: Students can provide ratings and feedback for attended events
- **Dashboard**: Personalized dashboards for students and administrators
- **Calendar View**: Visual calendar interface for event planning
- **Certificate Generation**: Generate participation certificates using jsPDF

### User Roles
- **Students**: Browse events, register, view dashboard, provide feedback
- **Administrators**: Create events, manage registrations, view analytics, create announcements

### Technical Features
- **Responsive Design**: Fully responsive for mobile, tablet, and desktop
- **Local Storage**: All data persisted in browser local storage
- **Modern UI**: Clean, professional interface with smooth animations
- **Color Scheme**: Consistent use of the specified luxury brand color palette

## Color Palette

The system uses a sophisticated color palette inspired by classical luxury brands:

- **Ceramic Yellow**: #F8D794 (Primary accent, buttons, highlights)
- **Pastel Beige**: #EFEACD (Backgrounds, secondary elements)
- **Red Carriage**: #9C0512 (Primary actions, important elements)
- **Mahogany**: #64090C (Secondary actions, text emphasis)
- **Bordeaux**: #0E0000 (Headers, footers, primary text)

## File Structure

```
CampusManagement/
├── index.html          # Main application file
├── styles.css          # Complete styling with color palette
├── script.js           # All JavaScript functionality
└── README.md           # This documentation
```

## Pages and Sections

### 1. Home Page
- Hero section with call-to-action buttons
- Feature highlights
- Upcoming events preview

### 2. Events Page
- Event grid with filtering and search
- Event cards with key information
- Category and status indicators

### 3. Event Details
- Comprehensive event information
- Registration functionality
- QR code generation
- Feedback section

### 4. Student Dashboard
- Personal statistics
- Recent activity feed
- Registered events list
- Quick access to certificates

### 5. Admin Dashboard
- System statistics
- Event management
- Registration overview
- Attendance tracking
- Feedback management

### 6. Announcements
- Priority-based announcement display
- Read/unread status tracking
- Administrative creation tools

### 7. Calendar View
- Monthly calendar layout
- Event visualization
- Navigation controls

## Key Components

### Navigation
- Sticky header with responsive menu
- Active page indicators
- Mobile-friendly hamburger menu

### Modal System
- Reusable modal component
- Form handling
- Dynamic content loading

### Notification System
- Toast-style notifications
- Multiple notification types (success, error, warning, info)
- Auto-dismiss functionality

### Forms
- Event creation form
- Announcement creation form
- Feedback submission form
- Validation and error handling

## Data Management

### Local Storage Structure
```javascript
{
  events: [],           // Event listings
  registrations: [],    // User registrations
  announcements: [],    // System announcements
  attendance: [],       // Attendance records
  feedback: [],         // User feedback
  notifications: [],    // User notifications
  currentUser: {}       // Current user profile
}
```

### Default Data
The system includes sample data for:
- 4 sample events
- 3 sample announcements
- Default user profile

## Responsive Breakpoints

- **Desktop**: 1024px and above
- **Tablet**: 768px - 1023px
- **Mobile**: 767px and below

## External Dependencies

- **Font Awesome**: Icons and UI elements
- **QRCode.js**: QR code generation
- **jsPDF**: Certificate generation

CDN links are included in the HTML file.

## Usage Instructions

1. Open `index.html` in a web browser
2. The system will initialize with sample data
3. Navigate using the header menu
4. All data is automatically saved to local storage
5. Refresh the page to persist data

## Admin Features

Administrators can:
- Create new events with detailed information
- Manage event capacity and registrations
- Create priority announcements
- View system statistics and analytics
- Simulate QR code scanning for attendance
- Generate certificates for participants

## Student Features

Students can:
- Browse and search events
- Register for events (capacity-limited)
- Generate personal QR codes
- View personal dashboard and statistics
- Provide feedback for attended events
- Download participation certificates
- Receive system notifications

## Technical Implementation

### JavaScript Architecture
- **Class-based system**: Main `CampusEventSystem` class
- **State management**: Centralized state with local storage
- **Event-driven**: Event listeners for user interactions
- **Modular functions**: Separated concerns for maintainability

### CSS Architecture
- **CSS Variables**: Centralized color management
- **Component-based styling**: Reusable component styles
- **Responsive grid**: Flexbox and CSS Grid layouts
- **Animation system**: Smooth transitions and micro-interactions

### HTML Structure
- **Semantic HTML5**: Proper element usage
- **Accessibility**: ARIA labels and semantic structure
- **SEO-friendly**: Meta tags and proper hierarchy

## Browser Compatibility

The system is compatible with all modern browsers:
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Future Enhancements

Potential improvements for future versions:
- Real-time synchronization
- Multi-user support
- Advanced analytics
- Email notifications
- Mobile app integration
- Payment processing
- Advanced filtering options
- Event reminders

## Support

For issues or questions:
1. Check browser console for errors
2. Verify local storage is enabled
3. Ensure all files are in the same directory
4. Test with different browser sizes for responsiveness

---

**Campus Event Management System** - Modern, efficient, and user-friendly event management for educational institutions.
