export interface LocalPlace {
  name: string
  area: string
  city: string
  ward: string
  lat: number
  lng: number
  keywords?: string[]
}

export interface LocalGeoResult {
  lat: number
  lng: number
  address: string
  locality: string
  area: string
  city: string
  ward: string
  distanceKm: number
  source: 'exif' | 'gps' | 'map' | 'search' | 'default'
}

/**
 * Curated offline spatial gazetteer for Greater Chennai & nearby Tamil Nadu hubs.
 * Enables 100% local reverse-geocoding and place search without external APIs.
 */
export const LOCAL_PLACES: LocalPlace[] = [
  // Central & South-Central Chennai (Ward-12 / Ward-08)
  { name: 'Anna Salai, Teynampet', area: 'Teynampet', city: 'Chennai', ward: 'Ward-12', lat: 13.0405, lng: 80.2504, keywords: ['mount road', 'dms'] },
  { name: 'T. Nagar Bus Terminus & Ranganathan St', area: 'T. Nagar', city: 'Chennai', ward: 'Ward-08', lat: 13.0389, lng: 80.2337, keywords: ['thyagaraya nagar', 'pondicherry bazaar', 'usman road'] },
  { name: 'Panagal Park, T. Nagar', area: 'T. Nagar', city: 'Chennai', ward: 'Ward-08', lat: 13.0418, lng: 80.2341 },
  { name: 'Nungambakkam High Road', area: 'Nungambakkam', city: 'Chennai', ward: 'Ward-08', lat: 13.0587, lng: 80.2425, keywords: ['valluvar kottam', 'loyola'] },
  { name: 'Kodambakkam Bridge & Arcot Road', area: 'Kodambakkam', city: 'Chennai', ward: 'Ward-08', lat: 13.0521, lng: 80.2255, keywords: ['liberty', 'power house'] },
  { name: 'Vadapalani Metro & 100 Feet Road', area: 'Vadapalani', city: 'Chennai', ward: 'Ward-08', lat: 13.0500, lng: 80.2121, keywords: ['forum mall', 'simson'] },
  { name: 'Ashok Nagar Pillar', area: 'Ashok Nagar', city: 'Chennai', ward: 'Ward-08', lat: 13.0373, lng: 80.2123 },
  { name: 'K.K. Nagar', area: 'K.K. Nagar', city: 'Chennai', ward: 'Ward-08', lat: 13.0410, lng: 80.1994, keywords: ['kk nagar'] },
  { name: 'West Mambalam', area: 'West Mambalam', city: 'Chennai', ward: 'Ward-08', lat: 13.0382, lng: 80.2279 },
  { name: 'Saidapet Anna Salai', area: 'Saidapet', city: 'Chennai', ward: 'Ward-12', lat: 13.0213, lng: 80.2231, keywords: ['little mount'] },
  { name: 'Alwarpet & TTK Road', area: 'Alwarpet', city: 'Chennai', ward: 'Ward-12', lat: 13.0335, lng: 80.2531 },
  { name: 'Mylapore & Luz Corner', area: 'Mylapore', city: 'Chennai', ward: 'Ward-12', lat: 13.0368, lng: 80.2676, keywords: ['kapaleeshwarar'] },
  { name: 'Mandaveli & R.A. Puram', area: 'Mandaveli', city: 'Chennai', ward: 'Ward-12', lat: 13.0258, lng: 80.2640, keywords: ['ra puram', 'greenways'] },
  { name: 'Santhome & Marina South', area: 'Santhome', city: 'Chennai', ward: 'Ward-12', lat: 13.0319, lng: 80.2788, keywords: ['foreshorer', 'lighthouse'] },
  { name: 'Royapettah & Express Avenue', area: 'Royapettah', city: 'Chennai', ward: 'Ward-12', lat: 13.0543, lng: 80.2641 },
  { name: 'Triplicane & Marina Beach', area: 'Triplicane', city: 'Chennai', ward: 'Ward-12', lat: 13.0588, lng: 80.2757, keywords: ['chepauk', 'parthasarathy'] },
  { name: 'Thousand Lights & Greams Road', area: 'Thousand Lights', city: 'Chennai', ward: 'Ward-12', lat: 13.0616, lng: 80.2558 },
  { name: 'Gopalapuram & Avvai Shanmugam Salai', area: 'Gopalapuram', city: 'Chennai', ward: 'Ward-12', lat: 13.0496, lng: 80.2587 },

  // North & Central Heritage Chennai (Ward-12 / Ward-15)
  { name: 'Egmore Railway Station & Pantheon Rd', area: 'Egmore', city: 'Chennai', ward: 'Ward-12', lat: 13.0732, lng: 80.2609 },
  { name: 'Chennai Central & Park Town', area: 'Park Town', city: 'Chennai', ward: 'Ward-12', lat: 13.0827, lng: 80.2755, keywords: ['central station', 'rippon'] },
  { name: 'Kilpauk & Poonamallee High Rd', area: 'Kilpauk', city: 'Chennai', ward: 'Ward-15', lat: 13.0837, lng: 80.2442, keywords: ['chetpet'] },
  { name: 'Purasaiwakkam', area: 'Purasaiwakkam', city: 'Chennai', ward: 'Ward-15', lat: 13.0906, lng: 80.2544 },
  { name: 'George Town & Parrys Corner', area: 'Parrys', city: 'Chennai', ward: 'Ward-12', lat: 13.0897, lng: 80.2882, keywords: ['broadway', 'high court'] },
  { name: 'Royapuram', area: 'Royapuram', city: 'Chennai', ward: 'Ward-15', lat: 13.1137, lng: 80.2954 },
  { name: 'Washermanpet', area: 'Washermanpet', city: 'Chennai', ward: 'Ward-15', lat: 13.1148, lng: 80.2818 },
  { name: 'Tondiarpet', area: 'Tondiarpet', city: 'Chennai', ward: 'Ward-15', lat: 13.1286, lng: 80.2888 },
  { name: 'Thiruvottiyur', area: 'Thiruvottiyur', city: 'Chennai', ward: 'Ward-15', lat: 13.1643, lng: 80.3001 },

  // North-West & Anna Nagar Corridor (Ward-15)
  { name: 'Anna Nagar Tower & 2nd Avenue', area: 'Anna Nagar', city: 'Chennai', ward: 'Ward-15', lat: 13.0850, lng: 80.2101, keywords: ['roundana'] },
  { name: 'Anna Nagar East', area: 'Anna Nagar East', city: 'Chennai', ward: 'Ward-15', lat: 13.0878, lng: 80.2225, keywords: ['chintamani'] },
  { name: 'Anna Nagar West & Thirumangalam', area: 'Anna Nagar West', city: 'Chennai', ward: 'Ward-15', lat: 13.0894, lng: 80.1972 },
  { name: 'Shenoy Nagar', area: 'Shenoy Nagar', city: 'Chennai', ward: 'Ward-15', lat: 13.0793, lng: 80.2281 },
  { name: 'Aminjikarai', area: 'Aminjikarai', city: 'Chennai', ward: 'Ward-15', lat: 13.0725, lng: 80.2236 },
  { name: 'Arumbakkam & Koyambedu CMBT', area: 'Koyambedu', city: 'Chennai', ward: 'Ward-15', lat: 13.0694, lng: 80.2053, keywords: ['cmbt', 'bus terminus', 'market'] },
  { name: 'Mogappair East & West', area: 'Mogappair', city: 'Chennai', ward: 'Ward-15', lat: 13.0842, lng: 80.1753 },
  { name: 'Villivakkam', area: 'Villivakkam', city: 'Chennai', ward: 'Ward-15', lat: 13.1086, lng: 80.2089 },
  { name: 'Perambur', area: 'Perambur', city: 'Chennai', ward: 'Ward-15', lat: 13.1187, lng: 80.2335, keywords: ['sembium', 'icf'] },
  { name: 'Kolathur', area: 'Kolathur', city: 'Chennai', ward: 'Ward-15', lat: 13.1240, lng: 80.2121 },
  { name: 'Madhavaram', area: 'Madhavaram', city: 'Chennai', ward: 'Ward-15', lat: 13.1488, lng: 80.2306 },
  { name: 'Ambattur Industrial Estate & OT', area: 'Ambattur', city: 'Chennai', ward: 'Ward-15', lat: 13.1143, lng: 80.1548 },
  { name: 'Korattur', area: 'Korattur', city: 'Chennai', ward: 'Ward-15', lat: 13.1087, lng: 80.1830 },
  { name: 'Avadi', area: 'Avadi', city: 'Chennai', ward: 'Ward-15', lat: 13.1067, lng: 80.0970 },
  { name: 'Red Hills (Puzhal)', area: 'Puzhal', city: 'Chennai', ward: 'Ward-15', lat: 13.1604, lng: 80.2022 },

  // South Chennai: Adyar, Guindy, Velachery (Ward-12)
  { name: 'Guindy Kathipara & Industrial Estate', area: 'Guindy', city: 'Chennai', ward: 'Ward-12', lat: 13.0067, lng: 80.2206, keywords: ['kathipara', 'anna university'] },
  { name: 'Adyar & LB Road', area: 'Adyar', city: 'Chennai', ward: 'Ward-12', lat: 13.0012, lng: 80.2565, keywords: ['indira nagar', 'gandhi nagar', 'besant'] },
  { name: 'Besant Nagar & Elliot’s Beach', area: 'Besant Nagar', city: 'Chennai', ward: 'Ward-12', lat: 13.0003, lng: 80.2667, keywords: ['bessy'] },
  { name: 'Kotturpuram', area: 'Kotturpuram', city: 'Chennai', ward: 'Ward-12', lat: 13.0180, lng: 80.2421 },
  { name: 'Velachery Vijayanagar & 100ft Rd', area: 'Velachery', city: 'Chennai', ward: 'Ward-12', lat: 12.9756, lng: 80.2207, keywords: ['phoenix', 'tansi nagar'] },
  { name: 'Velachery Bypass & Baby Nagar', area: 'Velachery', city: 'Chennai', ward: 'Ward-12', lat: 12.9815, lng: 80.2180 },
  { name: 'Taramani & IIT Research Park', area: 'Taramani', city: 'Chennai', ward: 'Ward-21', lat: 12.9862, lng: 80.2432 },
  { name: 'Thiruvanmiyur & ECR Junction', area: 'Thiruvanmiyur', city: 'Chennai', ward: 'Ward-21', lat: 12.9830, lng: 80.2594 },
  { name: 'Madipakkam & Koot Road', area: 'Madipakkam', city: 'Chennai', ward: 'Ward-12', lat: 12.9647, lng: 80.1961 },
  { name: 'Nanganallur', area: 'Nanganallur', city: 'Chennai', ward: 'Ward-03', lat: 12.9807, lng: 80.1882 },
  { name: 'Alandur & St. Thomas Mount', area: 'Alandur', city: 'Chennai', ward: 'Ward-03', lat: 12.9975, lng: 80.2006 },
  { name: 'Meenambakkam (Chennai Airport)', area: 'Meenambakkam', city: 'Chennai', ward: 'Ward-03', lat: 12.9875, lng: 80.1753, keywords: ['airport'] },

  // IT Corridor / OMR & ECR (Ward-21)
  { name: 'Perungudi OMR', area: 'Perungudi', city: 'Chennai', ward: 'Ward-21', lat: 12.9654, lng: 80.2461, keywords: ['omr', 'kandanchavadi'] },
  { name: 'Thoraipakkam OMR', area: 'Thoraipakkam', city: 'Chennai', ward: 'Ward-21', lat: 12.9396, lng: 80.2367, keywords: ['omr', 'mettuukuppam'] },
  { name: 'Karapakkam OMR', area: 'Karapakkam', city: 'Chennai', ward: 'Ward-21', lat: 12.9192, lng: 80.2300 },
  { name: 'Sholinganallur OMR Junction', area: 'Sholinganallur', city: 'Chennai', ward: 'Ward-21', lat: 12.9010, lng: 80.2279, keywords: ['elcot'] },
  { name: 'Navalur OMR', area: 'Navalur', city: 'Chennai', ward: 'Ward-21', lat: 12.8459, lng: 80.2265 },
  { name: 'Kelambakkam', area: 'Kelambakkam', city: 'Chennai', ward: 'Ward-21', lat: 12.7897, lng: 80.2202 },
  { name: 'Siruseri SIPCOT', area: 'Siruseri', city: 'Chennai', ward: 'Ward-21', lat: 12.8260, lng: 80.2200 },
  { name: 'Pallikaranai', area: 'Pallikaranai', city: 'Chennai', ward: 'Ward-21', lat: 12.9345, lng: 80.2054 },
  { name: 'Medavakkam Koot Road', area: 'Medavakkam', city: 'Chennai', ward: 'Ward-21', lat: 12.9171, lng: 80.1923 },
  { name: 'Neelankarai & Palavakkam ECR', area: 'Neelankarai', city: 'Chennai', ward: 'Ward-21', lat: 12.9489, lng: 80.2591, keywords: ['ecr', 'kottivakkam'] },
  { name: 'Injambakkam & Akkarai ECR', area: 'Injambakkam', city: 'Chennai', ward: 'Ward-21', lat: 12.9198, lng: 80.2512, keywords: ['ecr'] },

  // West & South-West Suburbs: Porur, Tambaram, Chromepet (Ward-03)
  { name: 'Porur Junction & Mount Poonamallee Rd', area: 'Porur', city: 'Chennai', ward: 'Ward-03', lat: 13.0382, lng: 80.1565, keywords: ['ramachandra'] },
  { name: 'Valasaravakkam', area: 'Valasaravakkam', city: 'Chennai', ward: 'Ward-08', lat: 13.0403, lng: 80.1723 },
  { name: 'Virugambakkam', area: 'Virugambakkam', city: 'Chennai', ward: 'Ward-08', lat: 13.0532, lng: 80.1921 },
  { name: 'Saligramam', area: 'Saligramam', city: 'Chennai', ward: 'Ward-08', lat: 13.0545, lng: 80.2015 },
  { name: 'Maduravoyal', area: 'Maduravoyal', city: 'Chennai', ward: 'Ward-03', lat: 13.0656, lng: 80.1652 },
  { name: 'Poonamallee', area: 'Poonamallee', city: 'Chennai', ward: 'Ward-03', lat: 13.0473, lng: 80.0945 },
  { name: 'Kundrathur', area: 'Kundrathur', city: 'Chennai', ward: 'Ward-03', lat: 12.9977, lng: 80.0972 },
  { name: 'Pallavaram GST Road', area: 'Pallavaram', city: 'Chennai', ward: 'Ward-03', lat: 12.9675, lng: 80.1491 },
  { name: 'Chromepet & MIT Gate', area: 'Chromepet', city: 'Chennai', ward: 'Ward-03', lat: 12.9516, lng: 80.1462 },
  { name: 'Tambaram Sanatorium & East/West', area: 'Tambaram', city: 'Chennai', ward: 'Ward-03', lat: 12.9249, lng: 80.1000, keywords: ['mcc', 'tambaram railway'] },
  { name: 'Selaiyur & Camp Road', area: 'Selaiyur', city: 'Chennai', ward: 'Ward-03', lat: 12.9096, lng: 80.1422 },
  { name: 'Perungalathur', area: 'Perungalathur', city: 'Chennai', ward: 'Ward-03', lat: 12.9048, lng: 80.0956 },
  { name: 'Vandalur & Kelambakkam Rd', area: 'Vandalur', city: 'Chennai', ward: 'Ward-03', lat: 12.8913, lng: 80.0810 },
  { name: 'Guduvanchery', area: 'Guduvanchery', city: 'Chennai', ward: 'Ward-03', lat: 12.8438, lng: 80.0604 },
  { name: 'Sriperumbudur & Thandalam', area: 'Sriperumbudur', city: 'Kanchipuram', ward: 'Ward-03', lat: 12.9674, lng: 79.9419, keywords: ['rajalakshmi', 'rit', 'chennai bangalore highway'] },
  { name: 'Tiruvallur Town', area: 'Tiruvallur', city: 'Tiruvallur', ward: 'Ward-15', lat: 13.1439, lng: 79.9089 },
  { name: 'Gummidipoondi', area: 'Gummidipoondi', city: 'Tiruvallur', ward: 'Ward-15', lat: 13.4083, lng: 80.1114 },
  { name: 'Mahabalipuram (Mamallapuram)', area: 'Mahabalipuram', city: 'Chengalpattu', ward: 'Ward-21', lat: 12.6208, lng: 80.1945 },
  { name: 'Chengalpattu', area: 'Chengalpattu', city: 'Chengalpattu', ward: 'Ward-03', lat: 12.6921, lng: 79.9760 },
  { name: 'Kanchipuram Town', area: 'Kanchipuram', city: 'Kanchipuram', ward: 'Ward-03', lat: 12.8342, lng: 79.7036 },

  // Major Tamil Nadu Cities & Towns
  { name: 'Gandhipuram, Coimbatore', area: 'Gandhipuram', city: 'Coimbatore', ward: 'Ward-08', lat: 11.0168, lng: 76.9558, keywords: ['coimbatore', 'kovai', 'rs puram', 'peelamedu'] },
  { name: 'Peelamedu & Avinashi Rd, Coimbatore', area: 'Peelamedu', city: 'Coimbatore', ward: 'Ward-08', lat: 11.0283, lng: 77.0273 },
  { name: 'Periyar Bus Stand & Simmakkal, Madurai', area: 'Madurai Central', city: 'Madurai', ward: 'Ward-12', lat: 9.9195, lng: 78.1193, keywords: ['madurai', 'meenakshi', 'anna nagar madurai'] },
  { name: 'Chatram & Thillai Nagar, Tiruchirappalli', area: 'Thillai Nagar', city: 'Tiruchirappalli', ward: 'Ward-12', lat: 10.7905, lng: 78.7047, keywords: ['trichy', 'tiruchirappalli', 'srirangam'] },
  { name: 'Five Roads & Hasthampatti, Salem', area: 'Salem Central', city: 'Salem', ward: 'Ward-15', lat: 11.6643, lng: 78.1460, keywords: ['salem'] },
  { name: 'Perundurai Rd & Town, Erode', area: 'Erode', city: 'Erode', ward: 'Ward-08', lat: 11.3410, lng: 77.7172 },
  { name: 'Avinashi Rd & Kumaran Rd, Tiruppur', area: 'Tiruppur', city: 'Tiruppur', ward: 'Ward-08', lat: 11.1085, lng: 77.3411, keywords: ['tirupur'] },
  { name: 'Katpadi & CMC Town, Vellore', area: 'Vellore', city: 'Vellore', ward: 'Ward-15', lat: 12.9165, lng: 79.1325, keywords: ['vellore', 'vit'] },
  { name: 'Old Bus Stand, Thanjavur', area: 'Thanjavur', city: 'Thanjavur', ward: 'Ward-12', lat: 10.7870, lng: 79.1378, keywords: ['tanjore'] },
  { name: 'Palayamkottai & Junction, Tirunelveli', area: 'Tirunelveli', city: 'Tirunelveli', ward: 'Ward-03', lat: 8.7139, lng: 77.7567, keywords: ['nellai'] },
  { name: 'Thoothukudi (Tuticorin) Town', area: 'Thoothukudi', city: 'Thoothukudi', ward: 'Ward-03', lat: 8.7642, lng: 78.1348, keywords: ['tuticorin'] },
  { name: 'Hosur SIPCOT & Bus Stand', area: 'Hosur', city: 'Hosur', ward: 'Ward-21', lat: 12.7409, lng: 77.8253 },
  { name: 'Nagercoil & Vadasery', area: 'Nagercoil', city: 'Kanyakumari', ward: 'Ward-03', lat: 8.1833, lng: 77.4119, keywords: ['kanyakumari'] },
  { name: 'Charing Cross, Ooty', area: 'Ooty', city: 'Nilgiris', ward: 'Ward-08', lat: 11.4102, lng: 76.6950, keywords: ['udhagamandalam'] },
  { name: 'Dindigul Town', area: 'Dindigul', city: 'Dindigul', ward: 'Ward-12', lat: 10.3624, lng: 77.9695 },
  { name: 'Cuddalore & Silver Beach Rd', area: 'Cuddalore', city: 'Cuddalore', ward: 'Ward-21', lat: 11.7480, lng: 79.7714 },
  { name: 'White Town & Anna Salai, Puducherry', area: 'Puducherry', city: 'Puducherry', ward: 'Ward-21', lat: 11.9416, lng: 79.8083, keywords: ['pondicherry', 'pondy'] },

  // Major Indian Metro Hubs (for nationwide testing & reporting)
  { name: 'MG Road & Indiranagar, Bengaluru', area: 'Indiranagar', city: 'Bengaluru', ward: 'Ward-12', lat: 12.9716, lng: 77.5946, keywords: ['bangalore', 'bengaluru', 'koramangala'] },
  { name: 'Whitefield & ITPL, Bengaluru', area: 'Whitefield', city: 'Bengaluru', ward: 'Ward-21', lat: 12.9698, lng: 77.7500, keywords: ['bangalore'] },
  { name: 'Electronic City, Bengaluru', area: 'Electronic City', city: 'Bengaluru', ward: 'Ward-21', lat: 12.8399, lng: 77.6770, keywords: ['bangalore'] },
  { name: 'Banjara Hills & HITEC City, Hyderabad', area: 'HITEC City', city: 'Hyderabad', ward: 'Ward-12', lat: 17.3850, lng: 78.4867, keywords: ['hyderabad', 'secunderabad'] },
  { name: 'MG Road & Ernakulam, Kochi', area: 'Ernakulam', city: 'Kochi', ward: 'Ward-12', lat: 9.9312, lng: 76.2673, keywords: ['cochin', 'kochi'] },
  { name: 'Thiruvananthapuram Central', area: 'Thiruvananthapuram', city: 'Thiruvananthapuram', ward: 'Ward-12', lat: 8.5241, lng: 76.9366, keywords: ['trivandrum'] },
  { name: 'Dadar & Bandra, Mumbai', area: 'Mumbai Central', city: 'Mumbai', ward: 'Ward-12', lat: 19.0760, lng: 72.8777, keywords: ['mumbai', 'bombay'] },
  { name: 'Shivajinagar, Pune', area: 'Pune Central', city: 'Pune', ward: 'Ward-12', lat: 18.5204, lng: 73.8567, keywords: ['pune'] },
  { name: 'Connaught Place, New Delhi', area: 'Central Delhi', city: 'New Delhi', ward: 'Ward-12', lat: 28.6139, lng: 77.2090, keywords: ['delhi', 'ncr', 'noida', 'gurgaon'] },
  { name: 'Park Street & Esplanade, Kolkata', area: 'Kolkata Central', city: 'Kolkata', ward: 'Ward-12', lat: 22.5726, lng: 88.3639, keywords: ['kolkata'] },
  { name: 'Tirupati Town', area: 'Tirupati', city: 'Tirupati', ward: 'Ward-15', lat: 13.6288, lng: 79.4192 },
  { name: 'Visakhapatnam Beach Rd', area: 'Visakhapatnam', city: 'Visakhapatnam', ward: 'Ward-21', lat: 17.6868, lng: 83.2185, keywords: ['vizag'] },
]

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

/**
 * 100% offline reverse geocoder using spatial nearest-match against the Chennai & regional gazetteer.
 * Zero external network/API requests.
 */
export function reverseGeocodeLocal(
  lat: number,
  lng: number,
  source: LocalGeoResult['source'] = 'gps'
): LocalGeoResult {
  let nearest = LOCAL_PLACES[0]
  let minDist = Infinity

  for (const place of LOCAL_PLACES) {
    const d = haversineKm(lat, lng, place.lat, place.lng)
    if (d < minDist) {
      minDist = d
      nearest = place
    }
  }

  const nameWithCity = nearest.name.includes(nearest.city)
    ? nearest.name
    : `${nearest.name}, ${nearest.city}`

  let address: string
  if (minDist <= 0.35) {
    address = nameWithCity
  } else if (minDist <= 4) {
    address = `Near ${nearest.name} (${minDist.toFixed(1)} km), ${nearest.city}`
  } else if (minDist <= 35) {
    address = `${nearest.area} (${minDist.toFixed(1)} km), ${nearest.city}`
  } else {
    address = `Location (${lat.toFixed(5)}, ${lng.toFixed(5)})`
  }

  return {
    lat,
    lng,
    address,
    locality: nearest.name,
    area: nearest.area,
    city: nearest.city,
    ward: nearest.ward,
    distanceKm: Number(minDist.toFixed(2)),
    source,
  }
}

/**
 * 100% offline instant locality search for Chennai areas, junctions, and wards.
 */
export function searchLocalPlaces(query: string, limit = 6): LocalPlace[] {
  const q = query.trim().toLowerCase()
  if (!q) return LOCAL_PLACES.slice(0, limit)

  const scored: Array<{ place: LocalPlace; score: number }> = []
  for (const place of LOCAL_PLACES) {
    const areaL = place.area.toLowerCase()
    const nameL = place.name.toLowerCase()
    const cityL = place.city.toLowerCase()
    const kw = (place.keywords || []).join(' ').toLowerCase()

    let score = 0
    if (areaL.startsWith(q) || cityL.startsWith(q)) score = 100
    else if (nameL.startsWith(q)) score = 90
    else if (areaL.includes(q) || cityL.includes(q)) score = 70
    else if (nameL.includes(q)) score = 60
    else if (kw.includes(q)) score = 50
    else if (place.ward.toLowerCase().includes(q)) score = 40

    if (score > 0) scored.push({ place, score })
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.place)
}

/**
 * Extracts embedded GPS coordinates locally from a JPEG photo's EXIF APP1 header.
 * Returns null if the image has no GPS EXIF tags. Zero external dependencies.
 */
export async function extractExifGpsFromFile(
  file: File
): Promise<{ lat: number; lng: number } | null> {
  try {
    const slice = file.slice(0, 131072)
    const buffer = await slice.arrayBuffer()
    const view = new DataView(buffer)

    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
      return null // Not JPEG
    }

    let offset = 2
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset, false)
      offset += 2

      if (marker === 0xffe1) {
        // Check "Exif\0\0"
        if (
          offset + 10 < view.byteLength &&
          view.getUint32(offset + 2, false) === 0x45786966 &&
          view.getUint16(offset + 6, false) === 0x0000
        ) {
          const tiffStart = offset + 8
          return parseTiffGps(view, tiffStart)
        }
      }

      if ((marker & 0xff00) !== 0xff00) break
      const segLen = view.getUint16(offset, false)
      if (segLen < 2) break
      offset += segLen
    }
  } catch {
    return null
  }
  return null
}

function parseTiffGps(view: DataView, tiffStart: number): { lat: number; lng: number } | null {
  if (tiffStart + 8 > view.byteLength) return null
  const endianTag = view.getUint16(tiffStart, false)
  const le = endianTag === 0x4949
  if (!le && endianTag !== 0x4d4d) return null

  const ifd0Offset = view.getUint32(tiffStart + 4, le)
  const ifd0Pos = tiffStart + ifd0Offset
  if (ifd0Pos + 2 > view.byteLength) return null

  const entries = view.getUint16(ifd0Pos, le)
  let gpsIfdOffset: number | null = null

  for (let i = 0; i < entries; i++) {
    const entryPos = ifd0Pos + 2 + i * 12
    if (entryPos + 12 > view.byteLength) break
    const tag = view.getUint16(entryPos, le)
    if (tag === 0x8825) {
      gpsIfdOffset = view.getUint32(entryPos + 8, le)
      break
    }
  }

  if (gpsIfdOffset === null) return null
  const gpsPos = tiffStart + gpsIfdOffset
  if (gpsPos + 2 > view.byteLength) return null

  const gpsEntries = view.getUint16(gpsPos, le)
  let latRef = 'N'
  let lngRef = 'E'
  let latVals: number[] | null = null
  let lngVals: number[] | null = null

  const readRational3 = (valOffset: number): number[] | null => {
    const abs = tiffStart + valOffset
    if (abs + 24 > view.byteLength) return null
    const out: number[] = []
    for (let k = 0; k < 3; k++) {
      const num = view.getUint32(abs + k * 8, le)
      const den = view.getUint32(abs + k * 8 + 4, le)
      out.push(den === 0 ? 0 : num / den)
    }
    return out
  }

  for (let i = 0; i < gpsEntries; i++) {
    const entryPos = gpsPos + 2 + i * 12
    if (entryPos + 12 > view.byteLength) break
    const tag = view.getUint16(entryPos, le)
    if (tag === 1) {
      latRef = String.fromCharCode(view.getUint8(entryPos + 8))
    } else if (tag === 2) {
      latVals = readRational3(view.getUint32(entryPos + 8, le))
    } else if (tag === 3) {
      lngRef = String.fromCharCode(view.getUint8(entryPos + 8))
    } else if (tag === 4) {
      lngVals = readRational3(view.getUint32(entryPos + 8, le))
    }
  }

  if (!latVals || !lngVals) return null
  let lat = latVals[0] + latVals[1] / 60 + latVals[2] / 3600
  let lng = lngVals[0] + lngVals[1] / 60 + lngVals[2] / 3600
  if (latRef === 'S') lat = -lat
  if (lngRef === 'W') lng = -lng

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) return null
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  return { lat, lng }
}
