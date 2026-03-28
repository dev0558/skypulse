// Major world airports with IATA/ICAO codes and coordinates
const AIRPORTS = {
  // Middle East
  DXB: { iata: "DXB", icao: "OMDB", name: "Dubai Intl", city: "Dubai", country: "AE", lat: 25.2528, lon: 55.3644 },
  AUH: { iata: "AUH", icao: "OMAA", name: "Abu Dhabi Intl", city: "Abu Dhabi", country: "AE", lat: 24.4430, lon: 54.6511 },
  DOH: { iata: "DOH", icao: "OTHH", name: "Hamad Intl", city: "Doha", country: "QA", lat: 25.2731, lon: 51.6081 },
  RUH: { iata: "RUH", icao: "OERK", name: "King Khalid Intl", city: "Riyadh", country: "SA", lat: 24.9576, lon: 46.6988 },
  JED: { iata: "JED", icao: "OEJN", name: "King Abdulaziz Intl", city: "Jeddah", country: "SA", lat: 21.6796, lon: 39.1565 },
  BAH: { iata: "BAH", icao: "OBBI", name: "Bahrain Intl", city: "Bahrain", country: "BH", lat: 26.2708, lon: 50.6336 },
  KWI: { iata: "KWI", icao: "OKBK", name: "Kuwait Intl", city: "Kuwait", country: "KW", lat: 29.2266, lon: 47.9689 },
  MCT: { iata: "MCT", icao: "OOMS", name: "Muscat Intl", city: "Muscat", country: "OM", lat: 23.5933, lon: 58.2844 },
  AMM: { iata: "AMM", icao: "OJAI", name: "Queen Alia Intl", city: "Amman", country: "JO", lat: 31.7226, lon: 35.9932 },
  TLV: { iata: "TLV", icao: "LLBG", name: "Ben Gurion", city: "Tel Aviv", country: "IL", lat: 32.0114, lon: 34.8867 },
  IST: { iata: "IST", icao: "LTFM", name: "Istanbul Airport", city: "Istanbul", country: "TR", lat: 41.2753, lon: 28.7519 },
  CAI: { iata: "CAI", icao: "HECA", name: "Cairo Intl", city: "Cairo", country: "EG", lat: 30.1219, lon: 31.4056 },

  // Europe
  LHR: { iata: "LHR", icao: "EGLL", name: "Heathrow", city: "London", country: "GB", lat: 51.4700, lon: -0.4543 },
  LGW: { iata: "LGW", icao: "EGKK", name: "Gatwick", city: "London", country: "GB", lat: 51.1537, lon: -0.1821 },
  STN: { iata: "STN", icao: "EGSS", name: "Stansted", city: "London", country: "GB", lat: 51.8850, lon: 0.2350 },
  MAN: { iata: "MAN", icao: "EGCC", name: "Manchester", city: "Manchester", country: "GB", lat: 53.3537, lon: -2.2750 },
  CDG: { iata: "CDG", icao: "LFPG", name: "Charles de Gaulle", city: "Paris", country: "FR", lat: 49.0097, lon: 2.5479 },
  ORY: { iata: "ORY", icao: "LFPO", name: "Orly", city: "Paris", country: "FR", lat: 48.7262, lon: 2.3652 },
  FRA: { iata: "FRA", icao: "EDDF", name: "Frankfurt", city: "Frankfurt", country: "DE", lat: 50.0379, lon: 8.5622 },
  MUC: { iata: "MUC", icao: "EDDM", name: "Munich", city: "Munich", country: "DE", lat: 48.3538, lon: 11.7861 },
  AMS: { iata: "AMS", icao: "EHAM", name: "Schiphol", city: "Amsterdam", country: "NL", lat: 52.3086, lon: 4.7639 },
  MAD: { iata: "MAD", icao: "LEMD", name: "Barajas", city: "Madrid", country: "ES", lat: 40.4983, lon: -3.5676 },
  BCN: { iata: "BCN", icao: "LEBL", name: "El Prat", city: "Barcelona", country: "ES", lat: 41.2971, lon: 2.0785 },
  FCO: { iata: "FCO", icao: "LIRF", name: "Fiumicino", city: "Rome", country: "IT", lat: 41.8003, lon: 12.2389 },
  MXP: { iata: "MXP", icao: "LIMC", name: "Malpensa", city: "Milan", country: "IT", lat: 45.6306, lon: 8.7281 },
  ZRH: { iata: "ZRH", icao: "LSZH", name: "Zurich", city: "Zurich", country: "CH", lat: 47.4647, lon: 8.5492 },
  VIE: { iata: "VIE", icao: "LOWW", name: "Vienna", city: "Vienna", country: "AT", lat: 48.1103, lon: 16.5697 },
  CPH: { iata: "CPH", icao: "EKCH", name: "Kastrup", city: "Copenhagen", country: "DK", lat: 55.6180, lon: 12.6561 },
  ARN: { iata: "ARN", icao: "ESSA", name: "Arlanda", city: "Stockholm", country: "SE", lat: 59.6519, lon: 17.9186 },
  OSL: { iata: "OSL", icao: "ENGM", name: "Gardermoen", city: "Oslo", country: "NO", lat: 60.1939, lon: 11.1004 },
  HEL: { iata: "HEL", icao: "EFHK", name: "Helsinki-Vantaa", city: "Helsinki", country: "FI", lat: 60.3172, lon: 24.9633 },
  LIS: { iata: "LIS", icao: "LPPT", name: "Lisbon", city: "Lisbon", country: "PT", lat: 38.7813, lon: -9.1359 },
  DUB: { iata: "DUB", icao: "EIDW", name: "Dublin", city: "Dublin", country: "IE", lat: 53.4213, lon: -6.2701 },
  ATH: { iata: "ATH", icao: "LGAV", name: "Athens Intl", city: "Athens", country: "GR", lat: 37.9364, lon: 23.9445 },
  WAW: { iata: "WAW", icao: "EPWA", name: "Chopin", city: "Warsaw", country: "PL", lat: 52.1657, lon: 20.9671 },
  PRG: { iata: "PRG", icao: "LKPR", name: "Vaclav Havel", city: "Prague", country: "CZ", lat: 50.1008, lon: 14.2600 },
  BRU: { iata: "BRU", icao: "EBBR", name: "Brussels", city: "Brussels", country: "BE", lat: 50.9014, lon: 4.4844 },
  SVO: { iata: "SVO", icao: "UUEE", name: "Sheremetyevo", city: "Moscow", country: "RU", lat: 55.9726, lon: 37.4146 },
  DME: { iata: "DME", icao: "UUDD", name: "Domodedovo", city: "Moscow", country: "RU", lat: 55.4088, lon: 37.9063 },
  LED: { iata: "LED", icao: "ULLI", name: "Pulkovo", city: "St Petersburg", country: "RU", lat: 59.8003, lon: 30.2625 },
  EDI: { iata: "EDI", icao: "EGPH", name: "Edinburgh", city: "Edinburgh", country: "GB", lat: 55.9500, lon: -3.3725 },
  BHX: { iata: "BHX", icao: "EGBB", name: "Birmingham", city: "Birmingham", country: "GB", lat: 52.4539, lon: -1.7480 },

  // North America
  JFK: { iata: "JFK", icao: "KJFK", name: "John F Kennedy", city: "New York", country: "US", lat: 40.6413, lon: -73.7781 },
  EWR: { iata: "EWR", icao: "KEWR", name: "Newark Liberty", city: "Newark", country: "US", lat: 40.6925, lon: -74.1687 },
  LAX: { iata: "LAX", icao: "KLAX", name: "Los Angeles Intl", city: "Los Angeles", country: "US", lat: 33.9425, lon: -118.4081 },
  ORD: { iata: "ORD", icao: "KORD", name: "O'Hare", city: "Chicago", country: "US", lat: 41.9742, lon: -87.9073 },
  ATL: { iata: "ATL", icao: "KATL", name: "Hartsfield-Jackson", city: "Atlanta", country: "US", lat: 33.6407, lon: -84.4277 },
  DFW: { iata: "DFW", icao: "KDFW", name: "Dallas/Fort Worth", city: "Dallas", country: "US", lat: 32.8998, lon: -97.0403 },
  SFO: { iata: "SFO", icao: "KSFO", name: "San Francisco Intl", city: "San Francisco", country: "US", lat: 37.6213, lon: -122.3790 },
  MIA: { iata: "MIA", icao: "KMIA", name: "Miami Intl", city: "Miami", country: "US", lat: 25.7959, lon: -80.2870 },
  SEA: { iata: "SEA", icao: "KSEA", name: "Seattle-Tacoma", city: "Seattle", country: "US", lat: 47.4502, lon: -122.3088 },
  BOS: { iata: "BOS", icao: "KBOS", name: "Logan Intl", city: "Boston", country: "US", lat: 42.3656, lon: -71.0096 },
  DEN: { iata: "DEN", icao: "KDEN", name: "Denver Intl", city: "Denver", country: "US", lat: 39.8561, lon: -104.6737 },
  IAD: { iata: "IAD", icao: "KIAD", name: "Dulles Intl", city: "Washington", country: "US", lat: 38.9531, lon: -77.4565 },
  IAH: { iata: "IAH", icao: "KIAH", name: "George Bush", city: "Houston", country: "US", lat: 29.9902, lon: -95.3368 },
  MSP: { iata: "MSP", icao: "KMSP", name: "Minneapolis-St Paul", city: "Minneapolis", country: "US", lat: 44.8848, lon: -93.2223 },
  DTW: { iata: "DTW", icao: "KDTW", name: "Detroit Metro", city: "Detroit", country: "US", lat: 42.2124, lon: -83.3534 },
  PHX: { iata: "PHX", icao: "KPHX", name: "Phoenix Sky Harbor", city: "Phoenix", country: "US", lat: 33.4373, lon: -112.0078 },
  MCO: { iata: "MCO", icao: "KMCO", name: "Orlando Intl", city: "Orlando", country: "US", lat: 28.4312, lon: -81.3081 },
  CLT: { iata: "CLT", icao: "KCLT", name: "Charlotte Douglas", city: "Charlotte", country: "US", lat: 35.2140, lon: -80.9431 },
  LAS: { iata: "LAS", icao: "KLAS", name: "Harry Reid Intl", city: "Las Vegas", country: "US", lat: 36.0840, lon: -115.1537 },
  HNL: { iata: "HNL", icao: "PHNL", name: "Daniel K. Inouye", city: "Honolulu", country: "US", lat: 21.3187, lon: -157.9225 },
  ANC: { iata: "ANC", icao: "PANC", name: "Ted Stevens", city: "Anchorage", country: "US", lat: 61.1743, lon: -149.9962 },
  YYZ: { iata: "YYZ", icao: "CYYZ", name: "Toronto Pearson", city: "Toronto", country: "CA", lat: 43.6777, lon: -79.6248 },
  YVR: { iata: "YVR", icao: "CYVR", name: "Vancouver Intl", city: "Vancouver", country: "CA", lat: 49.1967, lon: -123.1815 },
  YUL: { iata: "YUL", icao: "CYUL", name: "Montreal Trudeau", city: "Montreal", country: "CA", lat: 45.4706, lon: -73.7408 },
  MEX: { iata: "MEX", icao: "MMMX", name: "Mexico City Intl", city: "Mexico City", country: "MX", lat: 19.4363, lon: -99.0721 },
  CUN: { iata: "CUN", icao: "MMUN", name: "Cancun Intl", city: "Cancun", country: "MX", lat: 21.0365, lon: -86.8771 },

  // Asia
  HND: { iata: "HND", icao: "RJTT", name: "Haneda", city: "Tokyo", country: "JP", lat: 35.5494, lon: 139.7798 },
  NRT: { iata: "NRT", icao: "RJAA", name: "Narita", city: "Tokyo", country: "JP", lat: 35.7720, lon: 140.3929 },
  ICN: { iata: "ICN", icao: "RKSI", name: "Incheon", city: "Seoul", country: "KR", lat: 37.4602, lon: 126.4407 },
  PEK: { iata: "PEK", icao: "ZBAA", name: "Beijing Capital", city: "Beijing", country: "CN", lat: 40.0799, lon: 116.6031 },
  PKX: { iata: "PKX", icao: "ZBAD", name: "Beijing Daxing", city: "Beijing", country: "CN", lat: 39.5098, lon: 116.4105 },
  PVG: { iata: "PVG", icao: "ZSPD", name: "Pudong", city: "Shanghai", country: "CN", lat: 31.1443, lon: 121.8083 },
  HKG: { iata: "HKG", icao: "VHHH", name: "Hong Kong Intl", city: "Hong Kong", country: "HK", lat: 22.3080, lon: 113.9185 },
  SIN: { iata: "SIN", icao: "WSSS", name: "Changi", city: "Singapore", country: "SG", lat: 1.3502, lon: 103.9944 },
  BKK: { iata: "BKK", icao: "VTBS", name: "Suvarnabhumi", city: "Bangkok", country: "TH", lat: 13.6900, lon: 100.7501 },
  KUL: { iata: "KUL", icao: "WMKK", name: "Kuala Lumpur Intl", city: "Kuala Lumpur", country: "MY", lat: 2.7456, lon: 101.7099 },
  CGK: { iata: "CGK", icao: "WIII", name: "Soekarno-Hatta", city: "Jakarta", country: "ID", lat: -6.1256, lon: 106.6559 },
  MNL: { iata: "MNL", icao: "RPLL", name: "Ninoy Aquino", city: "Manila", country: "PH", lat: 14.5086, lon: 121.0198 },
  DEL: { iata: "DEL", icao: "VIDP", name: "Indira Gandhi", city: "Delhi", country: "IN", lat: 28.5562, lon: 77.1000 },
  BOM: { iata: "BOM", icao: "VABB", name: "Chhatrapati Shivaji", city: "Mumbai", country: "IN", lat: 19.0896, lon: 72.8656 },
  BLR: { iata: "BLR", icao: "VOBL", name: "Kempegowda", city: "Bangalore", country: "IN", lat: 13.1986, lon: 77.7066 },
  MAA: { iata: "MAA", icao: "VOMM", name: "Chennai Intl", city: "Chennai", country: "IN", lat: 12.9941, lon: 80.1709 },
  HYD: { iata: "HYD", icao: "VOHS", name: "Rajiv Gandhi", city: "Hyderabad", country: "IN", lat: 17.2403, lon: 78.4294 },
  CCU: { iata: "CCU", icao: "VECC", name: "Netaji Subhas", city: "Kolkata", country: "IN", lat: 22.6547, lon: 88.4467 },
  COK: { iata: "COK", icao: "VOCI", name: "Cochin Intl", city: "Kochi", country: "IN", lat: 10.1520, lon: 76.4019 },
  TPE: { iata: "TPE", icao: "RCTP", name: "Taiwan Taoyuan", city: "Taipei", country: "TW", lat: 25.0777, lon: 121.2325 },
  SGN: { iata: "SGN", icao: "VVTS", name: "Tan Son Nhat", city: "Ho Chi Minh", country: "VN", lat: 10.8188, lon: 106.6520 },
  HAN: { iata: "HAN", icao: "VVNB", name: "Noi Bai", city: "Hanoi", country: "VN", lat: 21.2212, lon: 105.8070 },
  CMB: { iata: "CMB", icao: "VCBI", name: "Bandaranaike", city: "Colombo", country: "LK", lat: 7.1808, lon: 79.8841 },
  KTM: { iata: "KTM", icao: "VNKT", name: "Tribhuvan", city: "Kathmandu", country: "NP", lat: 27.6966, lon: 85.3591 },
  DAC: { iata: "DAC", icao: "VGHS", name: "Hazrat Shahjalal", city: "Dhaka", country: "BD", lat: 23.8433, lon: 90.3978 },
  ISB: { iata: "ISB", icao: "OPIS", name: "Islamabad Intl", city: "Islamabad", country: "PK", lat: 33.5605, lon: 72.8526 },
  KHI: { iata: "KHI", icao: "OPKC", name: "Jinnah Intl", city: "Karachi", country: "PK", lat: 24.9065, lon: 67.1609 },
  LHE: { iata: "LHE", icao: "OPLA", name: "Allama Iqbal", city: "Lahore", country: "PK", lat: 31.5216, lon: 74.4036 },
  CAN: { iata: "CAN", icao: "ZGGG", name: "Baiyun", city: "Guangzhou", country: "CN", lat: 23.3924, lon: 113.2988 },
  SZX: { iata: "SZX", icao: "ZGSZ", name: "Bao'an", city: "Shenzhen", country: "CN", lat: 22.6393, lon: 113.8107 },
  CTU: { iata: "CTU", icao: "ZUUU", name: "Shuangliu", city: "Chengdu", country: "CN", lat: 30.5785, lon: 103.9471 },
  KIX: { iata: "KIX", icao: "RJBB", name: "Kansai", city: "Osaka", country: "JP", lat: 34.4347, lon: 135.2440 },

  // Oceania
  SYD: { iata: "SYD", icao: "YSSY", name: "Kingsford Smith", city: "Sydney", country: "AU", lat: -33.9461, lon: 151.1772 },
  MEL: { iata: "MEL", icao: "YMML", name: "Melbourne", city: "Melbourne", country: "AU", lat: -37.6690, lon: 144.8410 },
  BNE: { iata: "BNE", icao: "YBBN", name: "Brisbane", city: "Brisbane", country: "AU", lat: -27.3842, lon: 153.1175 },
  PER: { iata: "PER", icao: "YPPH", name: "Perth", city: "Perth", country: "AU", lat: -31.9403, lon: 115.9672 },
  AKL: { iata: "AKL", icao: "NZAA", name: "Auckland", city: "Auckland", country: "NZ", lat: -37.0082, lon: 174.7850 },

  // Africa
  JNB: { iata: "JNB", icao: "FAOR", name: "O.R. Tambo", city: "Johannesburg", country: "ZA", lat: -26.1392, lon: 28.2460 },
  CPT: { iata: "CPT", icao: "FACT", name: "Cape Town Intl", city: "Cape Town", country: "ZA", lat: -33.9649, lon: 18.6017 },
  ADD: { iata: "ADD", icao: "HAAB", name: "Bole Intl", city: "Addis Ababa", country: "ET", lat: 8.9779, lon: 38.7993 },
  NBO: { iata: "NBO", icao: "HKJK", name: "Jomo Kenyatta", city: "Nairobi", country: "KE", lat: -1.3192, lon: 36.9278 },
  LOS: { iata: "LOS", icao: "DNMM", name: "Murtala Muhammed", city: "Lagos", country: "NG", lat: 6.5774, lon: 3.3212 },
  CMN: { iata: "CMN", icao: "GMMN", name: "Mohammed V", city: "Casablanca", country: "MA", lat: 33.3675, lon: -7.5898 },
  ALG: { iata: "ALG", icao: "DAAG", name: "Houari Boumediene", city: "Algiers", country: "DZ", lat: 36.6910, lon: 3.2154 },
  TUN: { iata: "TUN", icao: "DTTA", name: "Tunis-Carthage", city: "Tunis", country: "TN", lat: 36.8510, lon: 10.2272 },

  // South America
  GRU: { iata: "GRU", icao: "SBGR", name: "Guarulhos", city: "Sao Paulo", country: "BR", lat: -23.4356, lon: -46.4731 },
  GIG: { iata: "GIG", icao: "SBGL", name: "Galeao", city: "Rio de Janeiro", country: "BR", lat: -22.8100, lon: -43.2506 },
  EZE: { iata: "EZE", icao: "SAEZ", name: "Ezeiza", city: "Buenos Aires", country: "AR", lat: -34.8222, lon: -58.5358 },
  SCL: { iata: "SCL", icao: "SCEL", name: "Arturo Merino", city: "Santiago", country: "CL", lat: -33.3930, lon: -70.7858 },
  BOG: { iata: "BOG", icao: "SKBO", name: "El Dorado", city: "Bogota", country: "CO", lat: 4.7016, lon: -74.1469 },
  LIM: { iata: "LIM", icao: "SPJC", name: "Jorge Chavez", city: "Lima", country: "PE", lat: -12.0219, lon: -77.1143 },

  // Maldives / Island destinations
  MLE: { iata: "MLE", icao: "VRMM", name: "Velana Intl", city: "Male", country: "MV", lat: 4.1918, lon: 73.5290 },
  MRU: { iata: "MRU", icao: "FIMP", name: "Sir Seewoosagur", city: "Mauritius", country: "MU", lat: -20.4302, lon: 57.6836 },
  SEZ: { iata: "SEZ", icao: "FSIA", name: "Seychelles Intl", city: "Mahe", country: "SC", lat: -4.6743, lon: 55.5218 },
};

export function getAirport(code) {
  if (!code) return null;
  const upper = code.toUpperCase().trim();
  // Try IATA first
  if (AIRPORTS[upper]) return AIRPORTS[upper];
  // Try ICAO
  for (const apt of Object.values(AIRPORTS)) {
    if (apt.icao === upper) return apt;
  }
  return null;
}

export function getAllAirports() {
  return AIRPORTS;
}
