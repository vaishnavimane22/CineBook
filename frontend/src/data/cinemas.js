// src/data/cinemas.js

export const CINEMAS_BY_CITY = {
  Pune: [
    {
      id: "pune-1",
      name: "PVR: Phoenix Marketcity, Pune",
      address: "Phoenix Marketcity, Nagar Road, Viman Nagar, Pune, Maharashtra",
      image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&q=80",
      image2: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600&q=80",
      facilities: ["Ticket Cancellation", "F&B", "MTicket", "Parking Facility", "Food Court"],
      slots: ["10:30 AM", "01:45 PM", "05:00 PM", "09:15 PM"],
      fastFilling: ["05:00 PM"],
    },
    {
      id: "pune-2",
      name: "INOX: Bund Garden, Pune",
      address: "Bund Garden Road, Sangamvadi, Pune, Maharashtra",
      image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&q=80",
      image2: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=600&q=80",
      facilities: ["Ticket Cancellation", "F&B", "MTicket", "Parking Facility"],
      slots: ["11:00 AM", "02:30 PM", "06:00 PM", "10:15 PM"],
      fastFilling: ["06:00 PM", "10:15 PM"],
    },
    {
      id: "pune-3",
      name: "Cinepolis: Seasons Mall, Pune",
      address: "Seasons Mall, Magarpatta City, Hadapsar, Pune, Maharashtra",
      image: "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=600&q=80",
      image2: "https://images.unsplash.com/photo-1531259683007-016a7b628fc3?w=600&q=80",
      facilities: ["Ticket Cancellation", "F&B", "MTicket", "Parking Facility", "Food Court", "Wheelchair Access"],
      slots: ["10:00 AM", "01:15 PM", "04:45 PM", "08:30 PM"],
      fastFilling: [],
    },
  ],
  Mumbai: [
    {
      id: "mum-1",
      name: "PVR: Juhu, Mumbai",
      address: "Juhu Tara Road, Juhu, Mumbai, Maharashtra",
      image: "https://images.unsplash.com/photo-1635805737707-575885ab0820?w=600&q=80",
      image2: "https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=600&q=80",
      facilities: ["Ticket Cancellation", "F&B", "MTicket", "Parking Facility"],
      slots: ["11:30 AM", "03:00 PM", "06:45 PM", "10:00 PM"],
      fastFilling: ["06:45 PM"],
    },
    {
      id: "mum-2",
      name: "INOX: Inorbit Mall, Malad",
      address: "Inorbit Mall, Malad West, Mumbai, Maharashtra",
      image: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=600&q=80",
      image2: "https://images.unsplash.com/photo-1616530940355-351fabd9524b?w=600&q=80",
      facilities: ["Ticket Cancellation", "F&B", "MTicket", "Food Court"],
      slots: ["10:15 AM", "02:00 PM", "05:30 PM", "09:45 PM"],
      fastFilling: ["05:30 PM", "09:45 PM"],
    },
  ],
  Ichalkaranji: [
    {
      id: "ich-1",
      name: "Fortune Cineplex: Ichalkaranji",
      address: "Fortune Plaza Mall, 2nd Floor, Sangli Road, Ichalkaranji, Maharashtra",
      image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&q=80",
      image2: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600&q=80",
      facilities: ["Ticket Cancellation", "F&B", "MTicket", "Parking Facility", "Food Court"],
      slots: ["06:00 PM", "10:15 PM"],
      fastFilling: [],
    },
    {
      id: "ich-2",
      name: "RadhaKrishna Cinema 3 Screen Multiplex",
      address: "Main Road, Ichalkaranji, Kolhapur District, Maharashtra",
      image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=600&q=80",
      image2: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=600&q=80",
      facilities: ["Ticket Cancellation", "F&B", "MTicket"],
      slots: ["06:00 PM"],
      fastFilling: [],
      dolbyAtmos: ["06:00 PM"],
    },
  ],
};

// Fallback for cities not in the list
export function getCinemasForCity(city) {
  return (
    CINEMAS_BY_CITY[city] || [
      {
        id: `${city.toLowerCase()}-1`,
        name: `City Multiplex: ${city}`,
        address: `Main Mall, ${city}, Maharashtra`,
        image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&q=80",
        image2: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600&q=80",
        facilities: ["Ticket Cancellation", "F&B", "MTicket", "Parking Facility"],
        slots: ["11:00 AM", "02:30 PM", "06:00 PM", "09:30 PM"],
        fastFilling: ["06:00 PM"],
      },
    ]
  );
}

export const SEAT_LAYOUT = {
  sections: [
    {
      name: "VIP BOX",
      price: 200,
      status: "SOLD OUT",
      rows: [
        { label: "V1", seats: [1,2,3,4,5,6,7,8], sold: [1,2,3,4,5,6,7,8] },
        { label: "V2", seats: [1,2,3,4,5,6,7,8], sold: [1,2,3,4,5,6,7,8] },
        { label: "V3", seats: [1,2,3,4,5,6,7,8], sold: [1,2,3,4,5,6,7,8] },
      ],
    },
    {
      name: "PR",
      price: 200,
      status: "AVAILABLE",
      rows: [
        { label: "PR", seats: Array.from({length:21}, (_,i)=>i+1), sold: [] },
      ],
    },
    {
      name: "VIP",
      price: 100,
      status: "AVAILABLE",
      rows: [
        { label: "A", seats: Array.from({length:19}, (_,i)=>i+1), sold: [9,10,11,12,13] },
        { label: "B", seats: Array.from({length:23}, (_,i)=>i+1), sold: [9,10,11,12,13,14] },
        { label: "C", seats: Array.from({length:23}, (_,i)=>i+1), sold: [11,12,13,14] },
      ],
    },
    {
      name: "GOLD",
      price: 100,
      status: "AVAILABLE",
      rows: [
        { label: "D", seats: Array.from({length:16}, (_,i)=>i+1), sold: [10,11] },
        { label: "E", seats: Array.from({length:16}, (_,i)=>i+1), sold: [] },
        { label: "F", seats: Array.from({length:16}, (_,i)=>i+1), sold: [] },
        { label: "G", seats: Array.from({length:16}, (_,i)=>i+1), sold: [8,9] },
        { label: "H", seats: Array.from({length:16}, (_,i)=>i+1), sold: [] },
      ],
    },
    {
      name: "SILVER",
      price: 100,
      status: "AVAILABLE",
      rows: [
        { label: "I", seats: Array.from({length:19}, (_,i)=>i+1), sold: [] },
        { label: "J", seats: Array.from({length:19}, (_,i)=>i+1), sold: [5,6] },
        { label: "K", seats: Array.from({length:19}, (_,i)=>i+1), sold: [] },
      ],
    },
  ],
};

export const DAYS = [
  { day: "SAT", date: 25, month: "APR", active: true },
  { day: "SUN", date: 26, month: "APR" },
  { day: "MON", date: 27, month: "APR" },
  { day: "TUE", date: 28, month: "APR" },
  { day: "WED", date: 29, month: "APR" },
  { day: "THU", date: 30, month: "APR" },
  { day: "FRI", date: 1, month: "MAY" },
];
