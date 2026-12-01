import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Modal,
  Image,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Linking,
  RefreshControl
} from 'react-native';
import {
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome5,
  Feather
} from '@expo/vector-icons';
import * as Location from 'expo-location';
import {
  CustomerAuthService,
  CustomerOrderService,
  CustomerServiceBookingService,
  StoreBootstrapService,
  CheckoutPaymentService
} from './src/services/api';
import { HELPLINE_NUMBERS } from './src/config';

// Fallback Config if offline on very first cold start
const FALLBACK_CONFIG = {
  storeName: 'KrisiMarg Fresh',
  deliveryTimeHeading: 'Delivery in 10-15 mins',
  defaultCity: 'Gorakhpur / Local Area',
  promoBadge: '100% FARM FRESH',
  promoTitle: 'Direct Farm To Doorstep',
  promoSubtitle: 'Pure Milk, Dahi & Veggies • No Forced Combo',
  deliveryFee: 0,
  freeDeliveryAbove: 199,
  minOrderAmount: 0,
  deliverySlots: [
    { id: 'morning', label: 'Morning Slot: 6:00 AM - 9:00 AM', time: '6:00 AM - 9:00 AM', icon: 'weather-sunny' },
    { id: 'evening', label: 'Evening Slot: 4:00 PM - 11:00 PM', time: '4:00 PM - 11:00 PM', icon: 'weather-sunset' },
    { id: 'instant', label: '24 Hours Instant Express Delivery', time: '24 Hours Instant Service', icon: 'lightning-bolt' }
  ],
  paymentGateways: [
    {
      id: 'gw_razorpay',
      code: 'razorpay',
      title: 'Razorpay Online (UPI / Cards / NetBanking)',
      subtitle: 'Pay via PhonePe, GPay, Paytm, Debit/Credit Card or NetBanking',
      icon: 'credit-card-outline',
      color: '#0284c7',
      extraFee: 0,
      isEnabled: true
    },
    {
      id: 'gw_cod',
      code: 'cod',
      title: 'Cash on Delivery (COD)',
      subtitle: 'Pay cash or QR at doorstep after delivery',
      icon: 'cash',
      color: '#d97706',
      extraFee: 0,
      isEnabled: true
    }
  ],
  helplines: HELPLINE_NUMBERS
};

const FALLBACK_SERVICES = [
  {
    _id: 'srv_elec',
    serviceType: 'electrician',
    title: 'Expert Electrician & Repair',
    hindiTitle: 'इलेक्ट्रीशियन व मोटर रिपेयर',
    iconFamily: 'MaterialCommunityIcons',
    iconName: 'flash-alert',
    color: '#d97706',
    tag: 'ON-DEMAND REPAIR',
    chargeLabel: 'Visit ₹99',
    baseCharge: 99,
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
    description: 'Farm tube-well starter motor, home wiring, inverters, switches & repair works.'
  },
  {
    _id: 'srv_doc',
    serviceType: 'doctor',
    title: 'Doctor & Veterinary Appointment',
    hindiTitle: 'डॉक्टर व पशु चिकित्सक',
    iconFamily: 'FontAwesome5',
    iconName: 'user-md',
    color: '#059669',
    tag: 'CERTIFIED CARE',
    chargeLabel: 'Consult ₹199',
    baseCharge: 199,
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
    description: 'Doorstep consultations & clinic visits by certified medical doctors and animal veterinary experts.'
  },
  {
    _id: 'srv_amb',
    serviceType: 'ambulance',
    title: '24/7 Emergency Ambulance',
    hindiTitle: '24/7 आपातकालीन एम्बुलेंस',
    iconFamily: 'FontAwesome5',
    iconName: 'ambulance',
    color: '#dc2626',
    tag: 'CRITICAL EMERGENCY',
    chargeLabel: 'Instant Dispatch',
    baseCharge: 0,
    isEmergencyDefault: true,
    image: 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=600&q=80',
    description: 'Instant oxygen-equipped medical ambulance dispatch with trained paramedic support within 10-15 mins.'
  },
  {
    _id: 'srv_bike',
    serviceType: 'bike',
    title: 'Bike Taxi & Parcel Delivery',
    hindiTitle: 'बाइक टैक्सी व पार्सल सेवा',
    iconFamily: 'MaterialCommunityIcons',
    iconName: 'motorbike',
    color: '#0284c7',
    tag: 'RAPID RIDE',
    chargeLabel: 'Starts ₹29',
    baseCharge: 29,
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
    description: 'Quick single passenger ride for local transit, railway station drops & fast parcel delivery.'
  },
  {
    _id: 'srv_car',
    serviceType: 'car',
    title: 'Car & Cab Taxi Booking',
    hindiTitle: 'कार / टैक्सी कैब सेवा',
    iconFamily: 'FontAwesome5',
    iconName: 'car-side',
    color: '#7c3aed',
    tag: 'FOUR WHEELER',
    chargeLabel: 'Starts ₹149',
    baseCharge: 149,
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=600&q=80',
    description: 'Comfortable four-wheeler AC car/cab for family travel, airport/railway drops & outstation trips.'
  }
];

function VectorIcon({ family = 'MaterialCommunityIcons', name = 'storefront-outline', size = 20, color = '#16a34a', style }) {
  if (family === 'FontAwesome5') {
    return <FontAwesome5 name={name || 'tools'} size={size} color={color} style={style} />;
  }
  if (family === 'Ionicons') {
    return <Ionicons name={name || 'apps'} size={size} color={color} style={style} />;
  }
  if (family === 'Feather') {
    return <Feather name={name || 'box'} size={size} color={color} style={style} />;
  }
  return <MaterialCommunityIcons name={name || 'storefront-outline'} size={size} color={color} style={style} />;
}

export default function App() {
  const [activeNav, setActiveNav] = useState('home'); // 'home', 'categories', 'services', 'orders', 'support'
  const [ordersSubTab, setOrdersSubTab] = useState('products'); // 'products' | 'bookings'

  // Dynamic Backend Data State
  const [isLoadingStore, setIsLoadingStore] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [storeConfig, setStoreConfig] = useState(FALLBACK_CONFIG);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState(FALLBACK_SERVICES);

  // Filters
  const [selectedCatId, setSelectedCatId] = useState('all');
  const [selectedSubCatId, setSelectedSubCatId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // User & Auth
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState({});
  const [pendingAction, setPendingAction] = useState(null); // 'checkout' | { type: 'service', service }

  // Location & Multiple Addresses State
  const [custLocation, setCustLocation] = useState({ latitude: null, longitude: null, formattedAddress: '' });
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [newAddrLabel, setNewAddrLabel] = useState('Home');
  const [newAddrFull, setNewAddrFull] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');
  const [newAddrPincode, setNewAddrPincode] = useState('');
  const [newAddrLandmark, setNewAddrLandmark] = useState('');
  const [newAddrDefault, setNewAddrDefault] = useState(true);
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  // Modals
  const [showCartModal, setShowCartModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [selectedService, setSelectedService] = useState(FALLBACK_SERVICES[0]);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [activeProductDetail, setActiveProductDetail] = useState(null);
  const [showOnlinePayModal, setShowOnlinePayModal] = useState(false);

  // Dynamic Checkout Form
  const [selectedSlot, setSelectedSlot] = useState(FALLBACK_CONFIG.deliverySlots[0].time);
  const [selectedGateway, setSelectedGateway] = useState(FALLBACK_CONFIG.paymentGateways[0]);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custCity, setCustCity] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Online Payment Flow State
  const [onlineOrderDraft, setOnlineOrderDraft] = useState(null);
  const [upiRefInput, setUpiRefInput] = useState('');
  const [razorpayOrderId, setRazorpayOrderId] = useState('');

  // Service Booking Form
  const [srvName, setSrvName] = useState('');
  const [srvPhone, setSrvPhone] = useState('');
  const [srvAddress, setSrvAddress] = useState('');
  const [srvCity, setSrvCity] = useState('');
  const [srvTime, setSrvTime] = useState('Immediate (Within 30 mins)');
  const [srvNotes, setSrvNotes] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [isPlacingService, setIsPlacingService] = useState(false);

  // Auth Form (NO OTP)
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerCity, setRegisterCity] = useState('');
  const [registerAddress, setRegisterAddress] = useState('');

  // Live Orders & Service Bookings History
  const [orderList, setOrderList] = useState([]);
  const [bookingList, setBookingList] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    await Promise.all([loadUserAndGuestInfo(), loadDynamicStore()]);
    await loadCustomerHistory();
  };

  const loadUserAndGuestInfo = async () => {
    try {
      const u = await CustomerAuthService.getUser();
      if (u) {
        applyAuthenticatedUser(u);
      }
    } catch (e) {}
  };

  const applyAuthenticatedUser = (u) => {
    if (!u) return;
    setUser(u);
    const phone = u.phone || u.mobile || '';
    setCustName(u.name || '');
    setCustPhone(phone);
    setSrvName(u.name || '');
    setSrvPhone(phone);

    const addrs = u.addresses || [];
    const defAddr = addrs.find(a => a.isDefault) || addrs[0];
    if (defAddr) {
      setSelectedAddressId(defAddr._id || '');
      setCustCity(defAddr.city || u.city || '');
      setCustAddress(defAddr.fullAddress || u.address || '');
      setSrvCity(defAddr.city || u.city || '');
      setSrvAddress(defAddr.fullAddress || u.address || '');
      if (defAddr.latitude && defAddr.longitude) {
        setCustLocation({ latitude: defAddr.latitude, longitude: defAddr.longitude, formattedAddress: defAddr.fullAddress });
      }
    } else {
      setCustCity(u.city || '');
      setCustAddress(u.address || '');
      setSrvCity(u.city || '');
      setSrvAddress(u.address || '');
      if (u.location && u.location.latitude) {
        setCustLocation(u.location);
      }
    }
  };

  const selectSavedAddress = (addr) => {
    if (!addr) return;
    setSelectedAddressId(addr._id || '');
    setCustAddress(addr.fullAddress || '');
    setCustCity(addr.city || '');
    setSrvAddress(addr.fullAddress || '');
    setSrvCity(addr.city || '');
    if (addr.latitude && addr.longitude) {
      setCustLocation({ latitude: addr.latitude, longitude: addr.longitude, formattedAddress: addr.fullAddress });
    }
  };

  const handleSaveNewAddress = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please sign in first to save delivery addresses.');
      return;
    }
    if (!newAddrFull.trim()) {
      Alert.alert('Address Required', 'Please enter house no, street or colony address.');
      return;
    }
    setIsSavingAddress(true);
    try {
      const res = await CustomerAuthService.addAddress({
        customerId: user._id,
        phone: user.phone || user.mobile,
        label: newAddrLabel,
        fullAddress: newAddrFull.trim(),
        city: newAddrCity.trim(),
        pincode: newAddrPincode.trim(),
        landmark: newAddrLandmark.trim(),
        latitude: custLocation.latitude,
        longitude: custLocation.longitude,
        isDefault: newAddrDefault
      });
      if (res.data) {
        applyAuthenticatedUser(res.data);
      }
      setNewAddrFull('');
      setNewAddrPincode('');
      setNewAddrLandmark('');
      setShowAddressModal(false);
      Alert.alert('Saved!', `${newAddrLabel} address added to your profile.`);
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not save address');
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleDeleteSavedAddress = async (addrId) => {
    if (!user || !addrId) return;
    try {
      const res = await CustomerAuthService.deleteAddress(addrId, user._id, user.phone || user.mobile);
      if (res.data) applyAuthenticatedUser(res.data);
    } catch (err) {
      Alert.alert('Error', err.message || 'Could not delete address');
    }
  };

  const reverseLookupNominatim = async (lat, lng) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      const addr = data?.address || {};
      const cityVal = addr.city || addr.town || addr.village || addr.state_district || '';
      const formatted = data?.display_name || '';
      return { cityVal, formatted };
    } catch (e) {
      return { cityVal: '', formatted: '' };
    }
  };

  const fetchCurrentLocation = async (silent = false) => {
    setIsFetchingLocation(true);
    try {
      let latitude = null;
      let longitude = null;
      let formattedAddress = '';
      let detectedCity = '';

      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.geolocation) {
          const pos = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 10000
            });
          });
          latitude = pos.coords.latitude;
          longitude = pos.coords.longitude;
          const nom = await reverseLookupNominatim(latitude, longitude);
          detectedCity = nom.cityVal;
          formattedAddress = nom.formatted || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        } else {
          throw new Error('Browser geolocation not available');
        }
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (!silent) Alert.alert('Permission Needed', 'Please allow GPS location permission to auto-fetch your delivery address.');
          return;
        }
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        latitude = loc.coords.latitude;
        longitude = loc.coords.longitude;

        const geo = await Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => []);
        if (geo && geo.length > 0) {
          const g = geo[0];
          detectedCity = g.city || g.subregion || g.district || g.region || '';
          formattedAddress = [g.name, g.street, g.district, g.city, g.postalCode]
            .filter(Boolean)
            .join(', ');
        }
        if (!formattedAddress) {
          const nom = await reverseLookupNominatim(latitude, longitude);
          detectedCity = detectedCity || nom.cityVal;
          formattedAddress = nom.formatted || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        }
      }

      if (latitude && longitude) {
        const locObj = { latitude, longitude, formattedAddress };
        setCustLocation(locObj);
        if (detectedCity) {
          setCustCity(detectedCity);
          setSrvCity(detectedCity);
          setRegisterCity(detectedCity);
          setNewAddrCity(detectedCity);
        }
        if (formattedAddress) {
          setCustAddress(formattedAddress);
          setSrvAddress(formattedAddress);
          setRegisterAddress(formattedAddress);
          setNewAddrFull(formattedAddress);
        }
        if (user?._id || user?.phone) {
          await CustomerAuthService.updateLocation({
            customerId: user._id,
            phone: user.phone || user.mobile,
            address: formattedAddress,
            city: detectedCity,
            location: locObj
          });
        }
        if (!silent) {
          Alert.alert('Location Detected', formattedAddress || `${detectedCity} (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
        }
      }
    } catch (err) {
      if (!silent) {
        Alert.alert('Location Notice', 'Could not detect GPS automatically. Please enter your address manually.');
      }
    } finally {
      setIsFetchingLocation(false);
    }
  };

  const loadDynamicStore = async () => {
    try {
      const data = await StoreBootstrapService.getBootstrap();
      if (data.config) {
        setStoreConfig(data.config);
        if (data.config.deliverySlots?.length > 0) {
          setSelectedSlot(data.config.deliverySlots[0].time);
        }
        if (data.config.paymentGateways?.length > 0) {
          setSelectedGateway(data.config.paymentGateways[0]);
        }
      }
      if (Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      if (Array.isArray(data.services) && data.services.length > 0) {
        setServices(data.services);
      }
    } catch (err) {
      console.warn('Bootstrap error, using cached/fallback config:', err.message);
    } finally {
      setIsLoadingStore(false);
    }
  };

  const loadCustomerHistory = async (overridePhone) => {
    setIsLoadingHistory(true);
    try {
      const phone = overridePhone || user?.phone || user?.mobile || '';
      if (!phone) {
        setOrderList([]);
        setBookingList([]);
        return;
      }
      const [ordersRes, bookingsRes, localOrders, localBookings] = await Promise.all([
        CustomerOrderService.getMyOrders(phone).catch(() => ({ data: [] })),
        CustomerServiceBookingService.getMyBookings(phone).catch(() => ({ data: [] })),
        CustomerOrderService.getLocalOrders(),
        CustomerServiceBookingService.getLocalBookings()
      ]);

      const remoteOrders = ordersRes.data || [];
      const remoteBookings = bookingsRes.data || [];

      const digits = phone.replace(/\D/g, '').slice(-10);
      const mergedOrders = [...remoteOrders];
      for (const lo of localOrders) {
        if ((lo.customerMobile || '').includes(digits) && !mergedOrders.some(ro => ro.orderId === lo.orderId)) {
          mergedOrders.push(lo);
        }
      }
      setOrderList(mergedOrders);

      const mergedBookings = [...remoteBookings];
      for (const lb of localBookings) {
        if ((lb.customerMobile || '').includes(digits) && !mergedBookings.some(rb => rb.bookingId === lb.bookingId)) {
          mergedBookings.push(lb);
        }
      }
      setBookingList(mergedBookings);
    } catch (e) {}
    finally {
      setIsLoadingHistory(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadDynamicStore(), loadCustomerHistory()]);
    setRefreshing(false);
  }, [user, custPhone]);

  // Cart Calculations
  const getProductId = (p) => p._id || p.id;
  const getProductPrice = (p) => Number(p.sellingPrice ?? p.price ?? 0);
  const getProductMrp = (p) => Number(p.mrp || getProductPrice(p));

  const addToCart = (product) => {
    if (product.isInStock === false) {
      Alert.alert('Out of Stock', 'This item is currently out of stock.');
      return;
    }
    const pid = getProductId(product);
    const maxQty = product.maxOrderQty || 20;
    const current = cart[pid] || 0;
    if (current >= maxQty) {
      Alert.alert('Limit Reached', `Maximum ${maxQty} units allowed per order.`);
      return;
    }
    setCart(prev => ({ ...prev, [pid]: current + 1 }));
  };

  const removeFromCart = (product) => {
    const pid = getProductId(product);
    setCart(prev => {
      const copy = { ...prev };
      if (copy[pid] > 1) {
        copy[pid] -= 1;
      } else {
        delete copy[pid];
      }
      return copy;
    });
  };

  const getCartTotalCount = () => Object.values(cart).reduce((sum, q) => sum + q, 0);

  const getCartSubtotal = () => {
    return Object.keys(cart).reduce((sum, pid) => {
      const p = products.find(x => getProductId(x) === pid);
      return sum + (p ? getProductPrice(p) * cart[pid] : 0);
    }, 0);
  };

  const getCartSavings = () => {
    return Object.keys(cart).reduce((sum, pid) => {
      const p = products.find(x => getProductId(x) === pid);
      if (!p) return sum;
      const diff = Math.max(0, getProductMrp(p) - getProductPrice(p));
      return sum + diff * cart[pid];
    }, 0);
  };

  const getDeliveryFee = () => {
    const sub = getCartSubtotal();
    if (sub === 0) return 0;
    const freeAbove = Number(storeConfig.freeDeliveryAbove || 0);
    if (freeAbove > 0 && sub >= freeAbove) return 0;
    return Number(storeConfig.deliveryFee || 0);
  };

  const getGatewayFee = () => Number(selectedGateway?.extraFee || 0);

  const getGrandTotal = () => getCartSubtotal() + getDeliveryFee() + getGatewayFee();

  // Auth Submit (Separate StoreCustomer Schema with Name, Email, Phone, Password, Location)
  const handleAuthSubmit = async () => {
    if (isRegisterMode) {
      if (!registerName.trim()) {
        Alert.alert('Name Required', 'Please enter your full name');
        return;
      }
      const cleanPhone = loginId.replace(/\D/g, '').slice(-10);
      if (cleanPhone.length < 10) {
        Alert.alert('Phone Required', 'Please enter a valid 10-digit mobile number');
        return;
      }
      if (!registerEmail.trim() || !registerEmail.includes('@')) {
        Alert.alert('Email Required', 'Please enter a valid email address');
        return;
      }
      if (!loginPass.trim() || loginPass.length < 4) {
        Alert.alert('Password Required', 'Please enter a password (at least 4 characters)');
        return;
      }
      setIsLoggingIn(true);
      try {
        const res = await CustomerAuthService.register({
          name: registerName.trim(),
          phone: cleanPhone,
          email: registerEmail.trim().toLowerCase(),
          password: loginPass.trim(),
          address: registerAddress.trim() || custAddress.trim(),
          city: registerCity.trim() || custCity.trim(),
          location: custLocation
        });
        const savedUser = res.data;
        applyAuthenticatedUser(savedUser);
        setShowAuthModal(false);
        loadCustomerHistory(savedUser.phone || savedUser.mobile);
        resumePendingAction();
        Alert.alert('Account Created!', `Welcome to ${storeConfig.storeName || 'KrisiMarg'}, ${savedUser.name}!`);
      } catch (err) {
        Alert.alert('Registration Failed', err.message || 'Could not register.');
      } finally {
        setIsLoggingIn(false);
      }
    } else {
      if (!loginId.trim() || !loginPass.trim()) {
        Alert.alert('Required', 'Please enter Mobile Number or Email, and Password.');
        return;
      }
      setIsLoggingIn(true);
      try {
        const res = await CustomerAuthService.login(loginId.trim(), loginPass.trim());
        applyAuthenticatedUser(res.data);
        setShowAuthModal(false);
        loadCustomerHistory(res.data?.phone || res.data?.mobile);
        resumePendingAction();
        Alert.alert('Welcome!', `Logged in as ${res.data?.name || 'Customer'}`);
      } catch (err) {
        Alert.alert('Login Failed', err.message || 'Invalid credentials.');
      } finally {
        setIsLoggingIn(false);
      }
    }
  };

  const resumePendingAction = () => {
    if (!pendingAction) return;
    const act = pendingAction;
    setPendingAction(null);
    if (act === 'checkout') {
      setShowCartModal(true);
    } else if (act?.type === 'service' && act.service) {
      setSelectedService(act.service);
      setIsEmergency(Boolean(act.service.isEmergencyDefault || act.service.serviceType === 'ambulance'));
      setShowServiceModal(true);
    }
  };

  const openCheckoutDrawer = () => {
    if (!user) {
      setPendingAction('checkout');
      Alert.alert(
        'Sign In Required',
        'Please login or register a customer account before placing an order.',
        [{ text: 'Login / Register', onPress: () => setShowAuthModal(true) }]
      );
      return;
    }
    setShowCartModal(true);
  };

  // Checkout Initiation (Requires Logged-In StoreCustomer)
  const handleInitiateCheckout = async () => {
    if (!user) {
      setShowCartModal(false);
      setPendingAction('checkout');
      Alert.alert('Login Required', 'Please Sign In or Register to complete your order.');
      setShowAuthModal(true);
      return;
    }
    if (!custName.trim()) {
      Alert.alert('Name Required', 'Please enter your full name');
      return;
    }
    if (!custPhone.trim() || custPhone.replace(/\D/g, '').length < 10) {
      Alert.alert('Phone Required', 'Please enter a valid 10-digit mobile number');
      return;
    }
    if (!custAddress.trim()) {
      Alert.alert('Address Required', 'Please enter your house / street address');
      return;
    }

    const subtotal = getCartSubtotal();
    if (storeConfig.minOrderAmount > 0 && subtotal < storeConfig.minOrderAmount) {
      Alert.alert('Minimum Order', `Minimum order amount is ₹${storeConfig.minOrderAmount}`);
      return;
    }

    const cartItems = Object.keys(cart).map(pid => {
      const p = products.find(x => getProductId(x) === pid);
      return {
        productId: pid,
        name: p?.name || 'Item',
        category: p?.categoryName || 'Store Product',
        quantity: cart[pid],
        unit: p?.unit || 'unit',
        price: getProductPrice(p),
        image: p?.image || ''
      };
    });

    if (cartItems.length === 0) {
      Alert.alert('Cart Empty', 'Please add items to cart before checkout.');
      return;
    }

    const gwCode = (selectedGateway?.code || 'cod').toLowerCase();
    const deliveryFee = getDeliveryFee();
    const gatewayFee = getGatewayFee();
    const totalAmount = getGrandTotal();

    const basePayload = {
      storeCustomer: user?._id || undefined,
      customerName: custName.trim(),
      customerMobile: custPhone.trim(),
      customerEmail: user?.email || '',
      deliveryAddress: custAddress.trim(),
      city: custCity.trim() || storeConfig.defaultCity || 'Local Area',
      location: custLocation,
      deliverySlot: selectedSlot,
      items: cartItems,
      subtotalAmount: subtotal,
      deliveryFee,
      gatewayFee,
      totalAmount,
      paymentMethod: selectedGateway?.title || 'Cash on Delivery',
      paymentGatewayCode: gwCode
    };

    if (gwCode === 'cod') {
      await submitFinalOrder({ ...basePayload, paymentStatus: 'pending' });
      return;
    }

    // Dynamic Razorpay / Online Gateway Flow
    setIsPlacingOrder(true);
    try {
      if (gwCode === 'razorpay' || gwCode === 'card' || gwCode === 'netbanking') {
        const rz = await CheckoutPaymentService.createRazorpayOrder(totalAmount, custName.trim(), custPhone.trim());
        const rzOrder = rz.order;
        const rzKeyId = rz.keyId || selectedGateway?.publicKey;

        // Real Interactive Razorpay Checkout Popup on Web Browser
        if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof document !== 'undefined' && rzOrder?.id && rzKeyId) {
          const openRazorpayPopup = () => {
            const options = {
              key: rzKeyId,
              amount: rzOrder.amount,
              currency: 'INR',
              name: storeConfig.storeName || 'KrisiMarg Fresh',
              description: `Store Order (${cartItems.length} items)`,
              order_id: rzOrder.id,
              prefill: {
                name: custName.trim(),
                email: user?.email || '',
                contact: custPhone.trim()
              },
              theme: { color: '#16a34a' },
              handler: async function (response) {
                const paidPayload = {
                  ...basePayload,
                  paymentStatus: 'paid',
                  paymentDetails: {
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    transactionId: response.razorpay_payment_id
                  }
                };
                await submitFinalOrder(paidPayload);
              }
            };
            const rzp = new window.Razorpay(options);
            rzp.open();
          };

          if (window.Razorpay) {
            setShowCartModal(false);
            openRazorpayPopup();
            setIsPlacingOrder(false);
            return;
          }

          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
          });
          setShowCartModal(false);
          openRazorpayPopup();
          setIsPlacingOrder(false);
          return;
        }

        setRazorpayOrderId(rzOrder?.id || '');
      } else {
        setRazorpayOrderId('');
      }
      setUpiRefInput('');
      setOnlineOrderDraft(basePayload);
      setShowCartModal(false);
      setShowOnlinePayModal(true);
    } catch (err) {
      setRazorpayOrderId('');
      setUpiRefInput('');
      setOnlineOrderDraft(basePayload);
      setShowCartModal(false);
      setShowOnlinePayModal(true);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const launchUpiApp = () => {
    const upiId = selectedGateway?.upiId || 'krisimarg@upi';
    const merchant = encodeURIComponent(selectedGateway?.merchantName || storeConfig.storeName || 'KrisiMarg');
    const amt = onlineOrderDraft?.totalAmount || getGrandTotal();
    const url = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${merchant}&am=${amt}&cu=INR&tn=${encodeURIComponent('KrisiMarg Store Order')}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('No UPI App Detected', `Please pay ₹${amt} to UPI ID: ${upiId} in GPay/PhonePe/Paytm and enter reference below.`);
    });
  };

  const completeOnlinePaymentOrder = async () => {
    if (!onlineOrderDraft) return;
    const isPaid = Boolean(upiRefInput.trim() || razorpayOrderId);
    const payload = {
      ...onlineOrderDraft,
      paymentStatus: upiRefInput.trim() ? 'paid' : 'verification_pending',
      paymentDetails: {
        upiRef: upiRefInput.trim(),
        razorpayOrderId,
        transactionId: upiRefInput.trim() || razorpayOrderId
      }
    };
    setShowOnlinePayModal(false);
    await submitFinalOrder(payload);
  };

  const submitFinalOrder = async (payload) => {
    setIsPlacingOrder(true);
    try {
      const res = await CustomerOrderService.createOrder(payload);
      const newOrder = res.data || {
        orderId: `ORD${Date.now()}`,
        status: 'pending',
        ...payload,
        createdAt: new Date().toISOString()
      };
      setOrderList(prev => [newOrder, ...prev]);
      setCart({});
      setShowCartModal(false);
      setOnlineOrderDraft(null);
      setTrackedOrder(newOrder);
      setShowTrackingModal(true);
    } catch (e) {
      Alert.alert('Order Error', e.message || 'Could not reach server. Please check internet connection.');
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // Service Booking (Requires Logged-In Customer)
  const openServiceBooking = (srv) => {
    if (!user) {
      setPendingAction({ type: 'service', service: srv });
      Alert.alert(
        'Sign In Required',
        `Please login or register a customer account before booking ${srv.title}.`,
        [{ text: 'Login / Register', onPress: () => setShowAuthModal(true) }]
      );
      return;
    }
    setSelectedService(srv);
    setIsEmergency(Boolean(srv.isEmergencyDefault || srv.serviceType === 'ambulance'));
    setShowServiceModal(true);
  };

  const handleBookService = async () => {
    if (!user) {
      setShowServiceModal(false);
      setShowAuthModal(true);
      return;
    }
    if (!srvName.trim() || !srvPhone.trim() || !srvAddress.trim()) {
      Alert.alert('Required Fields', 'Please enter Name, 10-digit Mobile, and Address.');
      return;
    }
    setIsPlacingService(true);
    const payload = {
      storeCustomer: user?._id || undefined,
      serviceType: selectedService.serviceType,
      serviceTitle: selectedService.title,
      customerName: srvName.trim(),
      customerMobile: srvPhone.trim(),
      customerEmail: user?.email || '',
      city: srvCity.trim() || storeConfig.defaultCity || 'Local Area',
      address: srvAddress.trim(),
      location: custLocation,
      preferredTime: srvTime,
      description: srvNotes.trim(),
      estimatedFee: selectedService.baseCharge || 0,
      isEmergency
    };

    try {
      const res = await CustomerServiceBookingService.bookService(payload);
      const created = res.data;
      if (created) {
        setBookingList(prev => [created, ...prev]);
      }
      setShowServiceModal(false);
      setSrvNotes('');
      const bkgId = created?.bookingId || 'SRV';
      Alert.alert(
        'Service Booked!',
        `Booking #${bkgId} confirmed for ${selectedService.title}. Track live partner details under Orders -> Service Bookings.`,
        [
          { text: 'View Booking', onPress: () => { setOrdersSubTab('bookings'); setActiveNav('orders'); } },
          { text: 'OK' }
        ]
      );
    } catch (e) {
      Alert.alert('Booking Error', e.message || 'Could not submit booking.');
    } finally {
      setIsPlacingService(false);
    }
  };

  // Filtering logic (Dynamic Category + Subcategory + Search)
  const selectedCategoryObj = categories.find(c => c._id === selectedCatId);
  const currentSubcategories = selectedCategoryObj?.subcategories || [];

  const filteredProducts = products.filter(p => {
    const pCatId = typeof p.category === 'object' ? p.category?._id : p.category;
    const pSubId = typeof p.subcategory === 'object' ? p.subcategory?._id : p.subcategory;

    const matchesCat = selectedCatId === 'all' || pCatId === selectedCatId;
    const matchesSub = selectedSubCatId === 'all' || pSubId === selectedSubCatId;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.hindiName || '').toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q) ||
      (p.categoryName || '').toLowerCase().includes(q);
    return matchesCat && matchesSub && matchesSearch;
  });

  const getOrderStepIndex = (status) => {
    switch ((status || 'pending').toLowerCase()) {
      case 'confirmed': return 1;
      case 'packed': return 2;
      case 'out_for_delivery': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  };

  const helplines = storeConfig.helplines?.length > 0 ? storeConfig.helplines : HELPLINE_NUMBERS;
  const primaryPhone = helplines[0]?.raw || '918840140844';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0b5e28" />

      {/* ================= TOP HEADER (DYNAMIC STORE CONFIG, ZERO EMOJIS) ================= */}
      <View style={styles.topHeader}>
        <View style={styles.headerLocationRow}>
          <TouchableOpacity style={styles.locationPill} onPress={() => fetchCurrentLocation(false)}>
            <View style={styles.flashIconCircle}>
              {isFetchingLocation ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <MaterialCommunityIcons name="crosshairs-gps" size={16} color="#ffffff" />
              )}
            </View>
            <View>
              <Text style={styles.deliveryTimeHeading}>
                {storeConfig.deliveryTimeHeading || 'Delivery in 10-15 mins'}
              </Text>
              <View style={styles.locationSubRow}>
                <Ionicons name="location-sharp" size={12} color="#86efac" />
                <Text style={styles.locationSubText} numberOfLines={1}>
                  {isFetchingLocation ? 'Detecting GPS...' : (custCity || custAddress || 'Tap to Auto-Fetch GPS')}
                </Text>
                <Ionicons name="chevron-down" size={12} color="#86efac" />
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.headerRightActions}>
            <TouchableOpacity
              style={styles.emergencyPill}
              onPress={() => Linking.openURL(`tel:${primaryPhone}`)}
            >
              <MaterialCommunityIcons name="alarm-light" size={14} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.emergencyPillText}>24/7 Help</Text>
            </TouchableOpacity>

            {user ? (
              <TouchableOpacity
                style={styles.profileAvatar}
                onPress={() => setShowAddressModal(true)}
              >
                <Text style={styles.profileAvatarText}>{user.name ? user.name[0].toUpperCase() : 'U'}</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.loginPill} onPress={() => setShowAuthModal(true)}>
                <Feather name="user" size={13} color="#0b5e28" style={{ marginRight: 4 }} />
                <Text style={styles.loginPillText}>Login</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder='Search milk, dahi, vegetables, services...'
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#94a3b8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Main Content */}
      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#16a34a']} />}
      >
        {/* ================= HOME STOREFRONT SCREEN ================= */}
        {activeNav === 'home' && (
          <View>
            {/* Dynamic Promo Banner */}
            <View style={styles.promoBanner}>
              <View style={styles.promoContent}>
                <View style={styles.promoBadge}>
                  <Text style={styles.promoBadgeText}>{storeConfig.promoBadge || '100% FARM FRESH'}</Text>
                </View>
                <Text style={styles.promoTitle}>{storeConfig.promoTitle || 'Direct Farm To Doorstep'}</Text>
                <Text style={styles.promoSubtitle}>{storeConfig.promoSubtitle || 'Single Item Orders • Fast Delivery'}</Text>
              </View>
              {storeConfig.promoBannerImage ? (
                <Image source={{ uri: storeConfig.promoBannerImage }} style={styles.promoBannerThumb} />
              ) : (
                <View style={styles.promoIconCircle}>
                  <MaterialCommunityIcons name="shield-check" size={32} color="#ffffff" />
                </View>
              )}
            </View>

            {/* Dynamic Delivery Slots Strip */}
            <View style={styles.slotsBar}>
              <View style={styles.slotsBarHeader}>
                <Feather name="clock" size={13} color="#92400e" style={{ marginRight: 4 }} />
                <Text style={styles.slotsBarTitle}>Slots:</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.slotsPillsRow}>
                  {(storeConfig.deliverySlots || []).map(slot => (
                    <View
                      key={slot.id}
                      style={[
                        styles.slotPill,
                        slot.isExpress && { backgroundColor: '#fee2e2', borderColor: '#fca5a5' }
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={slot.icon || 'clock-outline'}
                        size={11}
                        color={slot.isExpress ? '#dc2626' : '#78350f'}
                        style={{ marginRight: 3 }}
                      />
                      <Text style={[styles.slotPillText, slot.isExpress && { color: '#dc2626' }]}>
                        {slot.time}
                      </Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Dynamic Categories Horizontal Strip */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              <TouchableOpacity
                style={styles.catItem}
                onPress={() => {
                  setSelectedCatId('all');
                  setSelectedSubCatId('all');
                }}
              >
                <View style={[styles.catIconCircle, selectedCatId === 'all' && styles.catIconCircleActive]}>
                  <MaterialCommunityIcons
                    name="storefront-outline"
                    size={22}
                    color={selectedCatId === 'all' ? '#16a34a' : '#475569'}
                  />
                </View>
                <Text style={[styles.catItemLabel, selectedCatId === 'all' && styles.catItemLabelActive]} numberOfLines={1}>
                  All Items
                </Text>
              </TouchableOpacity>

              {categories.map(cat => {
                const isSelected = selectedCatId === cat._id;
                return (
                  <TouchableOpacity
                    key={cat._id}
                    style={styles.catItem}
                    onPress={() => {
                      setSelectedCatId(cat._id);
                      setSelectedSubCatId('all');
                    }}
                  >
                    <View style={[styles.catIconCircle, isSelected && styles.catIconCircleActive]}>
                      {cat.image ? (
                        <Image source={{ uri: cat.image }} style={styles.catThumbImg} />
                      ) : (
                        <VectorIcon
                          family={cat.iconFamily}
                          name={cat.iconName}
                          size={22}
                          color={isSelected ? '#16a34a' : '#475569'}
                        />
                      )}
                    </View>
                    <Text style={[styles.catItemLabel, isSelected && styles.catItemLabelActive]} numberOfLines={1}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Dynamic Subcategories Filter Pills when a Category has subcategories */}
            {currentSubcategories.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subCatScroll}>
                <TouchableOpacity
                  style={[styles.subCatPill, selectedSubCatId === 'all' && styles.subCatPillActive]}
                  onPress={() => setSelectedSubCatId('all')}
                >
                  <Text style={[styles.subCatPillText, selectedSubCatId === 'all' && styles.subCatPillTextActive]}>
                    All {selectedCategoryObj?.name}
                  </Text>
                </TouchableOpacity>
                {currentSubcategories.map(sub => {
                  const active = selectedSubCatId === sub._id;
                  return (
                    <TouchableOpacity
                      key={sub._id}
                      style={[styles.subCatPill, active && styles.subCatPillActive]}
                      onPress={() => setSelectedSubCatId(sub._id)}
                    >
                      <Text style={[styles.subCatPillText, active && styles.subCatPillTextActive]}>{sub.name}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {/* Products Section Header (Services are shown exclusively in Services tab) */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {selectedCategoryObj ? selectedCategoryObj.name : 'Store Fresh Products'}
              </Text>
              <Text style={styles.itemsCount}>{filteredProducts.length} items</Text>
            </View>

            {isLoadingStore && products.length === 0 ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#16a34a" />
                <Text style={{ marginTop: 10, color: '#64748b' }}>Loading live store items...</Text>
              </View>
            ) : filteredProducts.length === 0 ? (
              <View style={styles.emptyOrdersCard}>
                <Ionicons name="basket-outline" size={44} color="#94a3b8" />
                <Text style={styles.emptyOrdersTitle}>No products found</Text>
                <Text style={styles.emptyOrdersSub}>Try another category or pull down to refresh store.</Text>
              </View>
            ) : (
              <View style={styles.productGrid}>
                {filteredProducts.map(item => {
                  const pid = getProductId(item);
                  const qty = cart[pid] || 0;
                  const sp = getProductPrice(item);
                  const mrp = getProductMrp(item);
                  const disc = item.discountPercent ?? (mrp > sp ? Math.round(((mrp - sp) / mrp) * 100) : 0);

                  return (
                    <TouchableOpacity
                      key={pid}
                      activeOpacity={0.92}
                      style={styles.productCard}
                      onPress={() => {
                        setActiveProductDetail(item);
                        setShowProductModal(true);
                      }}
                    >
                      <View style={styles.cardHeaderRow}>
                        {disc > 0 ? (
                          <View style={styles.discountBadge}>
                            <Text style={styles.discountBadgeText}>{disc}% OFF</Text>
                          </View>
                        ) : (
                          <View style={styles.discountBadge}>
                            <Text style={styles.discountBadgeText}>{item.badgeText || 'FRESH'}</Text>
                          </View>
                        )}
                        <View style={styles.timeTag}>
                          <Feather name="clock" size={9} color="#64748b" style={{ marginRight: 2 }} />
                          <Text style={styles.timeTagText}>{item.deliveryTime || '15 mins'}</Text>
                        </View>
                      </View>

                      <Image source={{ uri: item.image }} style={styles.productImage} />

                      <View style={styles.productCardBody}>
                        <View style={styles.unitBrandRow}>
                          <Text style={styles.unitText}>{item.unit}</Text>
                          {item.brand ? <Text style={styles.brandTag} numberOfLines={1}>{item.brand}</Text> : null}
                        </View>
                        {item.hindiName ? (
                          <Text style={styles.productHindiText} numberOfLines={1}>{item.hindiName}</Text>
                        ) : null}
                        <Text style={styles.productEngText} numberOfLines={2}>{item.name}</Text>

                        <View style={styles.cardBottomRow}>
                          <View>
                            {mrp > sp && <Text style={styles.mrpStrike}>₹{mrp}</Text>}
                            <Text style={styles.priceTag}>₹{sp}</Text>
                          </View>

                          {item.isInStock === false ? (
                            <View style={styles.oosBadge}>
                              <Text style={styles.oosBadgeText}>OUT</Text>
                            </View>
                          ) : qty === 0 ? (
                            <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item)}>
                              <Text style={styles.addButtonText}>ADD</Text>
                            </TouchableOpacity>
                          ) : (
                            <View style={styles.stepperContainer}>
                              <TouchableOpacity style={styles.stepperBtn} onPress={() => removeFromCart(item)}>
                                <Text style={styles.stepperBtnText}>-</Text>
                              </TouchableOpacity>
                              <Text style={styles.stepperVal}>{qty}</Text>
                              <TouchableOpacity style={styles.stepperBtn} onPress={() => addToCart(item)}>
                                <Text style={styles.stepperBtnText}>+</Text>
                              </TouchableOpacity>
                            </View>
                          )}
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {/* ================= DYNAMIC CATEGORIES & SUBCATEGORIES SCREEN ================= */}
        {activeNav === 'categories' && (
          <View style={styles.screenPadding}>
            <Text style={styles.screenTitle}>Shop by Category & Subcategory</Text>
            {categories.map(cat => (
              <View key={cat._id} style={styles.categoryGroupCard}>
                <TouchableOpacity
                  style={styles.categoryGroupHeader}
                  onPress={() => {
                    setSelectedCatId(cat._id);
                    setSelectedSubCatId('all');
                    setActiveNav('home');
                  }}
                >
                  <Image
                    source={{ uri: cat.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80' }}
                    style={styles.categoryGroupImg}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.catTileTitle}>{cat.name}</Text>
                    {cat.hindiName ? <Text style={styles.catTileHindi}>{cat.hindiName}</Text> : null}
                    <Text style={styles.catTileSub}>{cat.description || 'Explore fresh items'}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#16a34a" />
                </TouchableOpacity>

                {cat.subcategories?.length > 0 && (
                  <View style={styles.subChipsGrid}>
                    {cat.subcategories.map(sub => (
                      <TouchableOpacity
                        key={sub._id}
                        style={styles.subGridChip}
                        onPress={() => {
                          setSelectedCatId(cat._id);
                          setSelectedSubCatId(sub._id);
                          setActiveNav('home');
                        }}
                      >
                        {sub.image ? <Image source={{ uri: sub.image }} style={styles.subChipImg} /> : null}
                        <Text style={styles.subGridChipText}>{sub.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ================= DYNAMIC 24/7 SERVICES SCREEN ================= */}
        {activeNav === 'services' && (
          <View style={styles.screenPadding}>
            <View style={styles.servicesBanner}>
              <View style={styles.servicesBannerHeader}>
                <MaterialCommunityIcons name="shield-star" size={24} color="#facc15" />
                <Text style={styles.servicesBannerTitle}>24/7 On-Demand Services</Text>
              </View>
              <Text style={styles.servicesBannerSub}>
                Electrician, Doctor, Emergency Ambulance, Bike, Car & local services dispatched live.
              </Text>
              <TouchableOpacity
                style={styles.urgentHelplineBtn}
                onPress={() => Linking.openURL(`tel:${primaryPhone}`)}
              >
                <Feather name="phone-call" size={14} color="#ffffff" style={{ marginRight: 6 }} />
                <Text style={styles.urgentHelplineBtnText}>Helpline: {helplines[0]?.display || '+91 884 014 0844'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.servicesStack}>
              {services.map(srv => (
                <View key={srv._id || srv.serviceType} style={styles.serviceItemCard}>
                  {srv.image ? <Image source={{ uri: srv.image }} style={styles.serviceImage} /> : null}
                  <View style={styles.serviceCardContent}>
                    <View style={styles.serviceCardTopRow}>
                      <View style={[styles.serviceTypeIconBox, { backgroundColor: srv.color || '#0284c7' }]}>
                        <VectorIcon family={srv.iconFamily} name={srv.iconName} size={17} color="#ffffff" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.serviceTitleText}>{srv.title}</Text>
                        <Text style={styles.serviceHindiText}>{srv.hindiTitle}</Text>
                      </View>
                      <View style={[styles.serviceTagPill, { backgroundColor: srv.color || '#0284c7' }]}>
                        <Text style={styles.serviceTagPillText}>{srv.tag}</Text>
                      </View>
                    </View>

                    <Text style={styles.serviceDescriptionText}>{srv.description || srv.desc}</Text>

                    <View style={styles.serviceBottomBar}>
                      <Text style={styles.serviceChargeLabel}>{srv.chargeLabel || 'Pay After Service'}</Text>
                      <TouchableOpacity
                        style={[styles.bookServiceButton, { backgroundColor: srv.color || '#0284c7', paddingHorizontal: 18 }]}
                        onPress={() => openServiceBooking(srv)}
                      >
                        <Text style={styles.bookServiceButtonText}>Book Now →</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ================= ORDERS & SERVICE BOOKINGS SCREEN ("BOOKING ALL SHOW") ================= */}
        {activeNav === 'orders' && (
          <View style={styles.screenPadding}>
            <View style={styles.ordersHeaderBar}>
              <Text style={styles.screenTitle}>My Orders & Bookings</Text>
              <TouchableOpacity style={styles.refreshChip} onPress={() => loadCustomerHistory()}>
                <Ionicons name="refresh" size={14} color="#16a34a" style={{ marginRight: 4 }} />
                <Text style={styles.refreshChipText}>Sync Live</Text>
              </TouchableOpacity>
            </View>

            {/* Sub-Tabs for Product Orders vs Service Bookings */}
            <View style={styles.subTabsRow}>
              <TouchableOpacity
                style={[styles.subTabBtn, ordersSubTab === 'products' && styles.subTabBtnActive]}
                onPress={() => setOrdersSubTab('products')}
              >
                <Ionicons
                  name="bag-check-outline"
                  size={15}
                  color={ordersSubTab === 'products' ? '#ffffff' : '#475569'}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.subTabBtnText, ordersSubTab === 'products' && styles.subTabBtnTextActive]}>
                  Product Orders ({orderList.length})
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.subTabBtn, ordersSubTab === 'bookings' && styles.subTabBtnActive]}
                onPress={() => setOrdersSubTab('bookings')}
              >
                <MaterialCommunityIcons
                  name="tools"
                  size={15}
                  color={ordersSubTab === 'bookings' ? '#ffffff' : '#475569'}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.subTabBtnText, ordersSubTab === 'bookings' && styles.subTabBtnTextActive]}>
                  Service Bookings ({bookingList.length})
                </Text>
              </TouchableOpacity>
            </View>

            {isLoadingHistory && (
              <ActivityIndicator size="small" color="#16a34a" style={{ marginBottom: 12 }} />
            )}

            {/* PRODUCT ORDERS LIST */}
            {ordersSubTab === 'products' && (
              orderList.length === 0 ? (
                <View style={styles.emptyOrdersCard}>
                  <Ionicons name="receipt-outline" size={48} color="#94a3b8" style={{ marginBottom: 10 }} />
                  <Text style={styles.emptyOrdersTitle}>No product orders yet</Text>
                  <Text style={styles.emptyOrdersSub}>Items ordered from Store will appear here with live tracking.</Text>
                  <TouchableOpacity style={styles.startShopButton} onPress={() => setActiveNav('home')}>
                    <Text style={styles.startShopButtonText}>Shop Store Products →</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                orderList.map((ord, idx) => (
                  <TouchableOpacity
                    key={ord._id || ord.orderId || idx}
                    style={styles.orderCardItem}
                    onPress={() => {
                      setTrackedOrder(ord);
                      setShowTrackingModal(true);
                    }}
                  >
                    <View style={styles.orderCardHeader}>
                      <View>
                        <Text style={styles.orderCardId}>Order #{ord.orderId}</Text>
                        <Text style={styles.orderCardDate}>
                          {ord.createdAt ? new Date(ord.createdAt).toLocaleString() : 'Just now'}
                        </Text>
                      </View>
                      <View style={styles.trackOrderBadge}>
                        <Ionicons name="navigate-circle" size={14} color="#16a34a" style={{ marginRight: 3 }} />
                        <Text style={styles.trackOrderBadgeText}>{(ord.status || 'pending').toUpperCase()}</Text>
                      </View>
                    </View>

                    <Text style={styles.orderCardSlot}>Slot: {ord.deliverySlot} • Payment: {ord.paymentMethod} ({ord.paymentStatus || 'pending'})</Text>
                    <Text style={styles.orderCardTotal}>Total Payable: ₹{ord.totalAmount}</Text>
                    <Text style={styles.orderCardAddress}>
                      Items: {(ord.items || []).map(i => `${i.name} x${i.quantity}`).join(', ')}
                    </Text>
                    <Text style={styles.orderCardAddress}>Address: {ord.deliveryAddress}, {ord.city}</Text>
                  </TouchableOpacity>
                ))
              )
            )}

            {/* SERVICE BOOKINGS LIST ("OTHER SERVICES SHOW") */}
            {ordersSubTab === 'bookings' && (
              bookingList.length === 0 ? (
                <View style={styles.emptyOrdersCard}>
                  <MaterialCommunityIcons name="tools" size={48} color="#94a3b8" style={{ marginBottom: 10 }} />
                  <Text style={styles.emptyOrdersTitle}>No service bookings yet</Text>
                  <Text style={styles.emptyOrdersSub}>Book Electrician, Doctor, Ambulance, Bike or Car Taxi in seconds.</Text>
                  <TouchableOpacity style={styles.startShopButton} onPress={() => setActiveNav('services')}>
                    <Text style={styles.startShopButtonText}>Explore 24/7 Services →</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                bookingList.map((bkg, idx) => (
                  <View key={bkg._id || bkg.bookingId || idx} style={styles.orderCardItem}>
                    <View style={styles.orderCardHeader}>
                      <View>
                        <Text style={styles.orderCardId}>#{(bkg.bookingId || 'SRV')} • {(bkg.serviceTitle || bkg.serviceType || '').toUpperCase()}</Text>
                        <Text style={styles.orderCardDate}>
                          {bkg.createdAt ? new Date(bkg.createdAt).toLocaleString() : 'Just now'}
                        </Text>
                      </View>
                      <View style={[styles.trackOrderBadge, bkg.isEmergency && { backgroundColor: '#fee2e2' }]}>
                        <Text style={[styles.trackOrderBadgeText, bkg.isEmergency && { color: '#dc2626' }]}>
                          {(bkg.status || 'pending').toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.orderCardSlot}>Time: {bkg.preferredTime}</Text>
                    <Text style={styles.orderCardAddress}>Location: {bkg.address}, {bkg.city}</Text>
                    {bkg.description ? <Text style={styles.orderCardAddress}>Notes: {bkg.description}</Text> : null}

                    {bkg.assignedPartner?.name ? (
                      <View style={styles.assignedPartnerBox}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.assignedPartnerTitle}>Assigned Partner: {bkg.assignedPartner.name}</Text>
                          <Text style={styles.assignedPartnerSub}>
                            Vehicle: {bkg.assignedPartner.vehicleNumber || 'On Way'} • Est. Fee: ₹{bkg.estimatedFee || 0}
                          </Text>
                        </View>
                        {bkg.assignedPartner.phone ? (
                          <TouchableOpacity
                            style={styles.callPartnerBtn}
                            onPress={() => Linking.openURL(`tel:${bkg.assignedPartner.phone}`)}
                          >
                            <Feather name="phone-call" size={12} color="#ffffff" style={{ marginRight: 4 }} />
                            <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold' }}>Call</Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    ) : null}
                  </View>
                ))
              )
            )}
          </View>
        )}

        {/* ================= SUPPORT & HELPLINES SCREEN ================= */}
        {activeNav === 'support' && (
          <View style={styles.screenPadding}>
            <View style={styles.supportBanner}>
              <Text style={styles.supportBannerTitle}>24/7 Dedicated Support</Text>
              <Text style={styles.supportBannerSub}>
                Direct lines for Customer Orders, Emergency Ambulance, Car/Bike Cab & Technicians.
              </Text>
            </View>

            {helplines.map((hp, idx) => (
              <View key={idx} style={styles.helplineCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.helplineLabel}>{hp.label}</Text>
                  <Text style={styles.helplineNumber}>{hp.display}</Text>
                </View>
                <View style={styles.helplineButtonsRow}>
                  <TouchableOpacity style={styles.callActionButton} onPress={() => Linking.openURL(`tel:${hp.raw}`)}>
                    <Feather name="phone" size={12} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.callActionButtonText}>Call</Text>
                  </TouchableOpacity>
                  {hp.whatsappEnabled !== false && (
                    <TouchableOpacity
                      style={styles.whatsappActionButton}
                      onPress={() => Linking.openURL(`https://wa.me/${hp.raw}?text=Namaste%20KrisiMarg`)}
                    >
                      <Ionicons name="logo-whatsapp" size={13} color="#ffffff" style={{ marginRight: 4 }} />
                      <Text style={styles.whatsappActionButtonText}>WhatsApp</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* ================= FLOATING STICKY CART BAR ================= */}
      {getCartTotalCount() > 0 && activeNav === 'home' && (
        <View style={styles.stickyCartContainer}>
          <TouchableOpacity style={styles.stickyCartBar} onPress={openCheckoutDrawer}>
            <View style={styles.stickyCartLeft}>
              <View style={styles.cartCountCircle}>
                <Text style={styles.cartCountCircleText}>{getCartTotalCount()}</Text>
              </View>
              <View>
                <Text style={styles.cartTotalPriceText}>₹{getCartSubtotal()}</Text>
                <Text style={styles.cartSavingsText}>
                  {getCartSavings() > 0 ? `Saved ₹${getCartSavings()}` : 'Express Delivery Ready'}
                </Text>
              </View>
            </View>

            <View style={styles.stickyCartRight}>
              <Text style={styles.viewCartButtonText}>View Cart</Text>
              <Ionicons name="arrow-forward" size={16} color="#ffffff" />
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* ================= BOTTOM TAB NAVIGATION ================= */}
      <View style={styles.bottomNavContainer}>
        <TouchableOpacity style={styles.navTabItem} onPress={() => setActiveNav('home')}>
          <Ionicons
            name={activeNav === 'home' ? 'storefront' : 'storefront-outline'}
            size={20}
            color={activeNav === 'home' ? '#16a34a' : '#64748b'}
          />
          <Text style={[styles.navTabLabel, activeNav === 'home' && styles.navTabLabelActive]}>Store</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navTabItem} onPress={() => setActiveNav('categories')}>
          <Ionicons
            name={activeNav === 'categories' ? 'grid' : 'grid-outline'}
            size={20}
            color={activeNav === 'categories' ? '#16a34a' : '#64748b'}
          />
          <Text style={[styles.navTabLabel, activeNav === 'categories' && styles.navTabLabelActive]}>Categories</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navTabItem} onPress={() => setActiveNav('services')}>
          <MaterialCommunityIcons
            name="tools"
            size={20}
            color={activeNav === 'services' ? '#16a34a' : '#64748b'}
          />
          <Text style={[styles.navTabLabel, activeNav === 'services' && styles.navTabLabelActive]}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navTabItem}
          onPress={() => {
            setActiveNav('orders');
            loadCustomerHistory();
          }}
        >
          <Ionicons
            name={activeNav === 'orders' ? 'receipt' : 'receipt-outline'}
            size={20}
            color={activeNav === 'orders' ? '#16a34a' : '#64748b'}
          />
          <Text style={[styles.navTabLabel, activeNav === 'orders' && styles.navTabLabelActive]}>Bookings</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navTabItem} onPress={() => setActiveNav('support')}>
          <Ionicons
            name={activeNav === 'support' ? 'headset' : 'headset-outline'}
            size={20}
            color={activeNav === 'support' ? '#16a34a' : '#64748b'}
          />
          <Text style={[styles.navTabLabel, activeNav === 'support' && styles.navTabLabelActive]}>Help</Text>
        </TouchableOpacity>
      </View>

      {/* ================= ZEPTO PRODUCT DETAIL MODAL ================= */}
      <Modal visible={showProductModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeaderRow}>
              <Text style={styles.drawerHeading} numberOfLines={1}>
                {activeProductDetail?.brand || 'Product Details'}
              </Text>
              <TouchableOpacity onPress={() => setShowProductModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>
            {activeProductDetail && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
                  {(activeProductDetail.images?.length > 0 ? activeProductDetail.images : [activeProductDetail.image]).map((imgUrl, idx) => (
                    <Image key={idx} source={{ uri: imgUrl }} style={styles.detailHeroImage} />
                  ))}
                </ScrollView>
                <View style={styles.detailMetaRow}>
                  <Text style={styles.discountBadgeText}>{activeProductDetail.categoryName}</Text>
                  {activeProductDetail.subcategoryName ? (
                    <Text style={styles.timeTagText}> • {activeProductDetail.subcategoryName}</Text>
                  ) : null}
                </View>
                <Text style={styles.detailTitle}>{activeProductDetail.name}</Text>
                {activeProductDetail.hindiName ? (
                  <Text style={styles.detailHindi}>{activeProductDetail.hindiName}</Text>
                ) : null}
                <Text style={styles.detailUnit}>Pack: {activeProductDetail.unit} • ETA: {activeProductDetail.deliveryTime || '15 mins'}</Text>

                {activeProductDetail.highlights ? (
                  <View style={styles.highlightsBox}>
                    <MaterialCommunityIcons name="check-decagram" size={16} color="#16a34a" style={{ marginRight: 6 }} />
                    <Text style={styles.highlightsText}>{activeProductDetail.highlights}</Text>
                  </View>
                ) : null}

                {activeProductDetail.description ? (
                  <Text style={styles.detailDesc}>{activeProductDetail.description}</Text>
                ) : null}

                <View style={styles.detailPriceFooter}>
                  <View>
                    <Text style={styles.mrpStrike}>MRP ₹{getProductMrp(activeProductDetail)}</Text>
                    <Text style={styles.detailPriceBig}>₹{getProductPrice(activeProductDetail)}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.addButton, { paddingHorizontal: 24, paddingVertical: 10 }]}
                    onPress={() => {
                      addToCart(activeProductDetail);
                      setShowProductModal(false);
                    }}
                  >
                    <Text style={styles.addButtonText}>ADD TO CART +</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ================= DYNAMIC CHECKOUT MODAL DRAWER ================= */}
      <Modal visible={showCartModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBackdrop}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeaderRow}>
              <Text style={styles.drawerHeading}>Review & Checkout</Text>
              <TouchableOpacity onPress={() => setShowCartModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Cart Items */}
              <View style={styles.cartItemsList}>
                {Object.keys(cart).map(pid => {
                  const p = products.find(x => getProductId(x) === pid);
                  if (!p) return null;
                  return (
                    <View key={pid} style={styles.cartItemRow}>
                      <Image source={{ uri: p.image }} style={styles.cartItemImage} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cartItemName}>{p.name}</Text>
                        <Text style={styles.cartItemPrice}>₹{getProductPrice(p)} / {p.unit}</Text>
                      </View>
                      <View style={styles.cartQtyStepper}>
                        <TouchableOpacity onPress={() => removeFromCart(p)}>
                          <Text style={styles.cartQtyBtnText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.cartQtyNumber}>{cart[pid]}</Text>
                        <TouchableOpacity onPress={() => addToCart(p)}>
                          <Text style={styles.cartQtyBtnText}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>

              {/* Dynamic Delivery Slots */}
              <Text style={styles.inputGroupHeading}>Choose Delivery Slot:</Text>
              <View style={styles.slotsRadioList}>
                {(storeConfig.deliverySlots || []).map(slot => (
                  <TouchableOpacity
                    key={slot.id}
                    style={[styles.slotRadioBox, selectedSlot === slot.time && styles.slotRadioBoxActive]}
                    onPress={() => setSelectedSlot(slot.time)}
                  >
                    <MaterialCommunityIcons
                      name={slot.icon || 'clock-outline'}
                      size={18}
                      color={selectedSlot === slot.time ? '#16a34a' : '#64748b'}
                      style={{ marginRight: 8 }}
                    />
                    <Text style={[styles.slotRadioText, selectedSlot === slot.time && styles.slotRadioTextActive]}>
                      {slot.label}
                    </Text>
                    {selectedSlot === slot.time && (
                      <Ionicons name="checkmark-circle" size={18} color="#16a34a" style={{ marginLeft: 'auto' }} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Multiple Saved Addresses + Auto-Location Fetch */}
              <View style={styles.sectionHeaderRowTight}>
                <Text style={styles.inputGroupHeading}>Delivery Address:</Text>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <TouchableOpacity
                    style={[styles.autoLocateBtn, { backgroundColor: '#0f172a' }]}
                    onPress={() => {
                      setShowCartModal(false);
                      setShowAddressModal(true);
                    }}
                  >
                    <Ionicons name="add-circle-outline" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.autoLocateBtnText}>Add / Saved</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.autoLocateBtn}
                    onPress={() => fetchCurrentLocation(false)}
                    disabled={isFetchingLocation}
                  >
                    <MaterialCommunityIcons name="crosshairs-gps" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.autoLocateBtnText}>
                      {isFetchingLocation ? 'Detecting...' : 'GPS'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {(user?.addresses || []).length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
                  {user.addresses.map(addr => {
                    const isPicked = selectedAddressId === addr._id || custAddress === addr.fullAddress;
                    return (
                      <TouchableOpacity
                        key={addr._id}
                        style={[styles.savedAddrChip, isPicked && styles.savedAddrChipActive]}
                        onPress={() => selectSavedAddress(addr)}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                          <Ionicons
                            name={addr.label === 'Work' ? 'briefcase-outline' : 'home-outline'}
                            size={12}
                            color={isPicked ? '#16a34a' : '#475569'}
                            style={{ marginRight: 4 }}
                          />
                          <Text style={[styles.savedAddrChipLabel, isPicked && { color: '#16a34a' }]}>
                            {addr.label} {addr.isDefault ? '(Default)' : ''}
                          </Text>
                        </View>
                        <Text style={styles.savedAddrChipText} numberOfLines={2}>{addr.fullAddress}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              )}

              {custLocation?.latitude ? (
                <Text style={styles.gpsDetectedTag}>
                  GPS Locked: {custLocation.latitude.toFixed(4)}, {custLocation.longitude.toFixed(4)}
                </Text>
              ) : null}
              <TextInput style={styles.modalTextInput} placeholder="Full Name *" value={custName} onChangeText={setCustName} />
              <TextInput
                style={styles.modalTextInput}
                placeholder="Mobile Number (10 digits) *"
                keyboardType="phone-pad"
                maxLength={10}
                value={custPhone}
                onChangeText={setCustPhone}
              />
              <TextInput style={styles.modalTextInput} placeholder="City / Area" value={custCity} onChangeText={setCustCity} />
              <TextInput style={styles.modalTextInput} placeholder="House No, Street, Colony *" value={custAddress} onChangeText={setCustAddress} />

              {/* Dynamic Payment Gateways */}
              <Text style={styles.inputGroupHeading}>Select Payment Gateway:</Text>
              <View style={styles.paymentMethodsList}>
                {(storeConfig.paymentGateways || []).map(gw => {
                  const isActive = selectedGateway?.id === gw.id;
                  return (
                    <TouchableOpacity
                      key={gw.id}
                      style={[styles.paymentMethodCard, isActive && styles.paymentMethodCardActive]}
                      onPress={() => setSelectedGateway(gw)}
                    >
                      <MaterialCommunityIcons
                        name={gw.icon || 'credit-card-outline'}
                        size={20}
                        color={gw.color || '#16a34a'}
                        style={{ marginRight: 8 }}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.paymentMethodTitle}>
                          {gw.title} {gw.extraFee > 0 ? `(+₹${gw.extraFee})` : ''}
                        </Text>
                        <Text style={styles.paymentMethodSub}>{gw.subtitle}</Text>
                      </View>
                      {isActive && <Ionicons name="checkmark-circle" size={18} color="#16a34a" />}
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Dynamic Bill Breakdown */}
              <View style={styles.billCard}>
                <View style={styles.billCardRow}>
                  <Text style={styles.billLabel}>Item Subtotal</Text>
                  <Text style={styles.billValue}>₹{getCartSubtotal()}</Text>
                </View>
                <View style={styles.billCardRow}>
                  <Text style={styles.billLabel}>Delivery Charges</Text>
                  <Text style={[styles.billValue, { color: getDeliveryFee() === 0 ? '#16a34a' : '#0f172a' }]}>
                    {getDeliveryFee() === 0 ? 'FREE' : `₹${getDeliveryFee()}`}
                  </Text>
                </View>
                {getGatewayFee() > 0 && (
                  <View style={styles.billCardRow}>
                    <Text style={styles.billLabel}>Payment Gateway Fee</Text>
                    <Text style={styles.billValue}>₹{getGatewayFee()}</Text>
                  </View>
                )}
                <View style={[styles.billCardRow, styles.billCardTotalRow]}>
                  <Text style={styles.billTotalLabel}>Total to Pay</Text>
                  <Text style={styles.billTotalValue}>₹{getGrandTotal()}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.submitOrderButton} disabled={isPlacingOrder} onPress={handleInitiateCheckout}>
                {isPlacingOrder ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.submitOrderButtonText}>
                    {selectedGateway?.code === 'cod'
                      ? `Place Order COD (₹${getGrandTotal()}) →`
                      : `Proceed to Pay ₹${getGrandTotal()} →`}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ================= DYNAMIC ONLINE PAYMENT GATEWAY MODAL ================= */}
      <Modal visible={showOnlinePayModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBackdrop}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeaderRow}>
              <Text style={styles.drawerHeading}>Complete Payment • ₹{onlineOrderDraft?.totalAmount}</Text>
              <TouchableOpacity onPress={() => setShowOnlinePayModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <View style={styles.gatewayConfirmBox}>
              <Text style={styles.gatewayMethodBadge}>{selectedGateway?.title}</Text>
              {selectedGateway?.upiId ? (
                <Text style={styles.gatewayDetailLine}>Merchant UPI ID: {selectedGateway.upiId}</Text>
              ) : null}
              {razorpayOrderId ? (
                <Text style={styles.gatewayDetailLine}>Gateway Order ID: {razorpayOrderId}</Text>
              ) : null}
              <Text style={styles.gatewayInstruction}>{selectedGateway?.instructions || 'Complete payment and confirm below.'}</Text>

              {selectedGateway?.code === 'upi' && (
                <TouchableOpacity style={styles.upiLaunchButton} onPress={launchUpiApp}>
                  <MaterialCommunityIcons name="lightning-bolt" size={18} color="#ffffff" style={{ marginRight: 6 }} />
                  <Text style={styles.upiLaunchButtonText}>Open UPI App (GPay / PhonePe / Paytm)</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.inputGroupHeading}>Enter UPI Ref / Transaction ID (Optional):</Text>
            <TextInput
              style={styles.modalTextInput}
              placeholder="e.g. 432198765432"
              value={upiRefInput}
              onChangeText={setUpiRefInput}
            />

            <TouchableOpacity style={styles.submitOrderButton} onPress={completeOnlinePaymentOrder}>
              <Text style={styles.submitOrderButtonText}>Confirm Payment & Place Order →</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ================= LIVE ORDER TRACKING MODAL (DYNAMIC STEPS) ================= */}
      <Modal visible={showTrackingModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.trackingDrawer}>
            <View style={styles.drawerHeaderRow}>
              <View>
                <Text style={styles.drawerHeading}>Order Live Tracking</Text>
                <Text style={styles.trackingIdSub}>
                  #{trackedOrder?.orderId || 'ORD-LIVE'} • Status: {(trackedOrder?.status || 'pending').toUpperCase()}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowTrackingModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            {(() => {
              const stepIdx = getOrderStepIndex(trackedOrder?.status);
              const steps = [
                { title: 'Order Placed & Pending', sub: 'Received at local center', icon: 'checkmark', fam: 'Ionicons' },
                { title: 'Confirmed & Preparing', sub: 'Quality inspection & packing', icon: 'package', fam: 'Feather' },
                { title: 'Out For Delivery', sub: `Slot: ${trackedOrder?.deliverySlot}`, icon: 'moped', fam: 'MaterialCommunityIcons' },
                { title: 'Delivered at Doorstep', sub: `${trackedOrder?.deliveryAddress}, ${trackedOrder?.city}`, icon: 'home-outline', fam: 'Ionicons' }
              ];
              return (
                <View style={styles.stepperContainer}>
                  {steps.map((st, idx) => {
                    const done = stepIdx >= idx;
                    return (
                      <View key={idx}>
                        <View style={styles.stepRow}>
                          <View style={[styles.stepCircleIcon, done ? styles.stepCircleIconDone : styles.stepCircleIconPending]}>
                            <VectorIcon family={st.fam} name={st.icon} size={15} color={done ? '#ffffff' : '#94a3b8'} />
                          </View>
                          <View style={styles.stepInfoBox}>
                            <Text style={done ? styles.stepDoneTitle : styles.stepPendingTitle}>{st.title}</Text>
                            <Text style={done ? styles.stepDoneSub : styles.stepPendingSub}>{st.sub}</Text>
                          </View>
                        </View>
                        {idx < steps.length - 1 && (
                          <View style={stepIdx > idx ? styles.stepConnectingLineDone : styles.stepConnectingLinePending} />
                        )}
                      </View>
                    );
                  })}
                </View>
              );
            })()}

            <View style={styles.dispatchHelpBox}>
              <View>
                <Text style={styles.dispatchHelpTitle}>Need Delivery Update?</Text>
                <Text style={styles.dispatchHelpSub}>Helpline: {helplines[0]?.display || '+91 884 014 0844'}</Text>
              </View>
              <TouchableOpacity style={styles.dispatchCallBtn} onPress={() => Linking.openURL(`tel:${primaryPhone}`)}>
                <Feather name="phone-call" size={12} color="#ffffff" style={{ marginRight: 4 }} />
                <Text style={styles.dispatchCallBtnText}>Call</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ================= SERVICE BOOKING MODAL ================= */}
      <Modal visible={showServiceModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBackdrop}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeaderRow}>
              <Text style={styles.drawerHeading}>Book {selectedService.title}</Text>
              <TouchableOpacity onPress={() => setShowServiceModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.emergencySwitchContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialCommunityIcons name="alarm-light" size={18} color="#dc2626" style={{ marginRight: 6 }} />
                  <Text style={styles.emergencySwitchLabel}>Critical Emergency Dispatch</Text>
                </View>
                <TouchableOpacity
                  style={[styles.emergencyToggleButton, isEmergency && styles.emergencyToggleButtonActive]}
                  onPress={() => setIsEmergency(e => !e)}
                >
                  <Text style={styles.emergencyToggleText}>{isEmergency ? 'YES' : 'NO'}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.sectionHeaderRowTight}>
                <Text style={styles.inputGroupHeading}>Customer Details ({selectedService.chargeLabel || 'Pay on Visit'}):</Text>
                <TouchableOpacity
                  style={styles.autoLocateBtn}
                  onPress={() => fetchCurrentLocation(false)}
                  disabled={isFetchingLocation}
                >
                  <MaterialCommunityIcons name="crosshairs-gps" size={14} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.autoLocateBtnText}>
                    {isFetchingLocation ? 'Detecting...' : 'Use GPS'}
                  </Text>
                </TouchableOpacity>
              </View>
              <TextInput style={styles.modalTextInput} placeholder="Full Name *" value={srvName} onChangeText={setSrvName} />
              <TextInput
                style={styles.modalTextInput}
                placeholder="Mobile Number *"
                keyboardType="phone-pad"
                maxLength={10}
                value={srvPhone}
                onChangeText={setSrvPhone}
              />
              <TextInput style={styles.modalTextInput} placeholder="City / Area" value={srvCity} onChangeText={setSrvCity} />
              <TextInput style={styles.modalTextInput} placeholder="Exact Address / Location *" value={srvAddress} onChangeText={setSrvAddress} />
              <TextInput
                style={[styles.modalTextInput, { height: 60 }]}
                placeholder="Describe your requirement (e.g. motor repair / cab destination)"
                multiline
                value={srvNotes}
                onChangeText={setSrvNotes}
              />

              <TouchableOpacity
                style={[styles.submitOrderButton, { backgroundColor: selectedService.color || '#0284c7' }]}
                disabled={isPlacingService}
                onPress={handleBookService}
              >
                {isPlacingService ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.submitOrderButtonText}>Confirm Booking →</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ================= CUSTOMER LOGIN / SIGN UP MODAL (SEPARATE CUSTOMER SCHEMA) ================= */}
      <Modal visible={showAuthModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBackdrop}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeaderRow}>
              <Text style={styles.drawerHeading}>{isRegisterMode ? 'Customer Registration' : 'Customer Sign In'}</Text>
              <TouchableOpacity onPress={() => { setShowAuthModal(false); setPendingAction(null); }}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.authNoticeText}>
                {isRegisterMode
                  ? 'Register with Name, Phone, Email, Password & Location to order items or book services.'
                  : 'Sign in with Phone Number or Email + Password (No OTP required). Login is required before placing an order.'}
              </Text>

              {isRegisterMode && (
                <TextInput style={styles.modalTextInput} placeholder="Full Name *" value={registerName} onChangeText={setRegisterName} />
              )}

              <TextInput
                style={styles.modalTextInput}
                placeholder={isRegisterMode ? 'Mobile Number (10 digits) *' : 'Mobile Number or Email *'}
                keyboardType={isRegisterMode ? 'phone-pad' : 'default'}
                autoCapitalize="none"
                maxLength={isRegisterMode ? 10 : undefined}
                value={loginId}
                onChangeText={setLoginId}
              />

              {isRegisterMode && (
                <TextInput
                  style={styles.modalTextInput}
                  placeholder="Email Address *"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={registerEmail}
                  onChangeText={setRegisterEmail}
                />
              )}

              <TextInput
                style={styles.modalTextInput}
                placeholder="Password *"
                secureTextEntry
                value={loginPass}
                onChangeText={setLoginPass}
              />

              {isRegisterMode && (
                <View>
                  <TouchableOpacity
                    style={[styles.autoLocateBtn, { alignSelf: 'flex-start', marginBottom: 10 }]}
                    onPress={() => fetchCurrentLocation(false)}
                    disabled={isFetchingLocation}
                  >
                    <MaterialCommunityIcons name="crosshairs-gps" size={14} color="#ffffff" style={{ marginRight: 5 }} />
                    <Text style={styles.autoLocateBtnText}>
                      {isFetchingLocation ? 'Fetching Current GPS Location...' : 'Auto-Fetch GPS Location'}
                    </Text>
                  </TouchableOpacity>
                  <TextInput
                    style={styles.modalTextInput}
                    placeholder="City / Area"
                    value={registerCity}
                    onChangeText={setRegisterCity}
                  />
                  <TextInput
                    style={styles.modalTextInput}
                    placeholder="House No, Street, Colony Address"
                    value={registerAddress}
                    onChangeText={setRegisterAddress}
                  />
                </View>
              )}

              <TouchableOpacity style={styles.submitOrderButton} disabled={isLoggingIn} onPress={handleAuthSubmit}>
                {isLoggingIn ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.submitOrderButtonText}>{isRegisterMode ? 'Register Account →' : 'Sign In →'}</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity style={{ marginTop: 14, paddingVertical: 8, alignItems: 'center' }} onPress={() => setIsRegisterMode(!isRegisterMode)}>
                <Text style={{ color: '#0b5e28', fontWeight: '600', fontSize: 13 }}>
                  {isRegisterMode ? 'Already registered? Sign In' : 'New customer? Register an Account'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ================= PROFILE & MULTIPLE ADDRESSES MODAL ================= */}
      <Modal visible={showAddressModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBackdrop}>
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeaderRow}>
              <Text style={styles.drawerHeading}>Account & Saved Addresses</Text>
              <TouchableOpacity onPress={() => setShowAddressModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {user && (
                <View style={styles.profileSummaryBox}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#0f172a' }}>{user.name}</Text>
                    <Text style={{ fontSize: 12, color: '#475569' }}>{user.phone || user.mobile} • {user.email}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.logoutChipBtn}
                    onPress={async () => {
                      await CustomerAuthService.clearAuth();
                      setUser(null);
                      setOrderList([]);
                      setBookingList([]);
                      setShowAddressModal(false);
                      Alert.alert('Signed Out', 'You have logged out.');
                    }}
                  >
                    <Text style={{ color: '#dc2626', fontWeight: 'bold', fontSize: 12 }}>Logout</Text>
                  </TouchableOpacity>
                </View>
              )}

              <Text style={styles.inputGroupHeading}>Saved Delivery Addresses ({(user?.addresses || []).length}):</Text>
              {(user?.addresses || []).length === 0 ? (
                <Text style={{ fontSize: 12, color: '#64748b', marginBottom: 12 }}>No saved addresses yet. Add Home, Work or Farm address below.</Text>
              ) : (
                user.addresses.map(addr => (
                  <View key={addr._id} style={styles.savedAddrRow}>
                    <TouchableOpacity
                      style={{ flex: 1 }}
                      onPress={() => {
                        selectSavedAddress(addr);
                        setShowAddressModal(false);
                      }}
                    >
                      <Text style={{ fontWeight: 'bold', fontSize: 13, color: '#0f172a' }}>
                        {addr.label} {addr.isDefault ? '• Default' : ''}
                      </Text>
                      <Text style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>{addr.fullAddress}</Text>
                      <Text style={{ fontSize: 11, color: '#64748b' }}>{addr.city} {addr.pincode}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleDeleteSavedAddress(addr._id)} style={{ padding: 6 }}>
                      <Ionicons name="trash-outline" size={18} color="#dc2626" />
                    </TouchableOpacity>
                  </View>
                ))
              )}

              <View style={styles.sectionHeaderRowTight}>
                <Text style={styles.inputGroupHeading}>Add New Address:</Text>
                <TouchableOpacity style={styles.autoLocateBtn} onPress={() => fetchCurrentLocation(false)} disabled={isFetchingLocation}>
                  <MaterialCommunityIcons name="crosshairs-gps" size={13} color="#ffffff" style={{ marginRight: 4 }} />
                  <Text style={styles.autoLocateBtnText}>{isFetchingLocation ? 'Detecting...' : 'Use GPS'}</Text>
                </TouchableOpacity>
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                {['Home', 'Work', 'Farm', 'Other'].map(lbl => (
                  <TouchableOpacity
                    key={lbl}
                    style={[styles.subCatPill, newAddrLabel === lbl && styles.subCatPillActive]}
                    onPress={() => setNewAddrLabel(lbl)}
                  >
                    <Text style={[styles.subCatPillText, newAddrLabel === lbl && styles.subCatPillTextActive]}>{lbl}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput style={styles.modalTextInput} placeholder="House No, Street, Colony *" value={newAddrFull} onChangeText={setNewAddrFull} />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput style={[styles.modalTextInput, { flex: 1 }]} placeholder="City / Town" value={newAddrCity} onChangeText={setNewAddrCity} />
                <TextInput style={[styles.modalTextInput, { width: 110 }]} placeholder="Pincode" keyboardType="number-pad" maxLength={6} value={newAddrPincode} onChangeText={setNewAddrPincode} />
              </View>
              <TextInput style={styles.modalTextInput} placeholder="Landmark (Optional)" value={newAddrLandmark} onChangeText={setNewAddrLandmark} />

              <TouchableOpacity style={styles.submitOrderButton} disabled={isSavingAddress} onPress={handleSaveNewAddress}>
                {isSavingAddress ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.submitOrderButtonText}>Save Address →</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0b5e28' },
  topHeader: { backgroundColor: '#0b5e28', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14 },
  headerLocationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  locationPill: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flashIconCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#16a34a', alignItems: 'center', justifyContent: 'center' },
  deliveryTimeHeading: { color: '#ffffff', fontSize: 14, fontWeight: 'bold', letterSpacing: 0.2 },
  locationSubRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  locationSubText: { color: '#86efac', fontSize: 11, maxWidth: 130 },
  headerRightActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  emergencyPill: { backgroundColor: '#dc2626', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  emergencyPillText: { color: '#ffffff', fontSize: 11, fontWeight: 'bold' },
  loginPill: { backgroundColor: '#ffffff', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  loginPillText: { color: '#0b5e28', fontSize: 11, fontWeight: 'bold' },
  profileAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#facc15', alignItems: 'center', justifyContent: 'center' },
  profileAvatarText: { color: '#000000', fontWeight: 'bold' },
  searchBar: { backgroundColor: '#ffffff', borderRadius: 12, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 42 },
  searchInput: { flex: 1, fontSize: 13, color: '#0f172a' },
  mainScroll: { flex: 1, backgroundColor: '#f8fafc' },
  promoBanner: { backgroundColor: '#15803d', margin: 16, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', elevation: 2 },
  promoContent: { flex: 1, paddingRight: 8 },
  promoBadge: { backgroundColor: 'rgba(255,255,255,0.2)', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginBottom: 4 },
  promoBadgeText: { color: '#ffffff', fontSize: 10, fontWeight: 'bold' },
  promoTitle: { color: '#ffffff', fontSize: 18, fontWeight: 'bold' },
  promoSubtitle: { color: '#dcfce7', fontSize: 12, marginTop: 2 },
  promoIconCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  promoBannerThumb: { width: 58, height: 58, borderRadius: 12 },
  slotsBar: { backgroundColor: '#fef3c7', marginHorizontal: 16, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  slotsBarHeader: { flexDirection: 'row', alignItems: 'center', marginRight: 6 },
  slotsBarTitle: { fontSize: 11, fontWeight: 'bold', color: '#92400e' },
  slotsPillsRow: { flexDirection: 'row', gap: 6 },
  slotPill: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#fde68a', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, flexDirection: 'row', alignItems: 'center' },
  slotPillText: { fontSize: 10, fontWeight: 'bold', color: '#78350f' },
  categoryScroll: { paddingLeft: 16, marginBottom: 10 },
  catItem: { alignItems: 'center', marginRight: 16, width: 70 },
  catIconCircle: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', elevation: 2, borderWidth: 1.5, borderColor: '#f1f5f9', overflow: 'hidden' },
  catIconCircleActive: { backgroundColor: '#f0fdf4', borderColor: '#16a34a' },
  catThumbImg: { width: 50, height: 50, borderRadius: 25 },
  catItemLabel: { fontSize: 11, color: '#475569', fontWeight: '600', marginTop: 6, textAlign: 'center' },
  catItemLabelActive: { color: '#16a34a', fontWeight: 'bold' },
  subCatScroll: { paddingLeft: 16, marginBottom: 12 },
  subCatPill: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8 },
  subCatPillActive: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  subCatPillText: { fontSize: 11, fontWeight: '600', color: '#475569' },
  subCatPillTextActive: { color: '#ffffff' },
  quickServicesBar: { marginHorizontal: 16, marginBottom: 14, backgroundColor: '#ffffff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  quickServicesHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  quickServicesTitle: { fontSize: 12, fontWeight: 'bold', color: '#0f172a' },
  quickServicesViewAll: { fontSize: 11, fontWeight: 'bold', color: '#16a34a' },
  quickServiceChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: 10, padding: 8, marginRight: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  quickServiceIcon: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  quickServiceChipTitle: { fontSize: 12, fontWeight: 'bold', color: '#0f172a', maxWidth: 80 },
  quickServiceChipCharge: { fontSize: 10, color: '#16a34a', fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 10 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#0f172a' },
  itemsCount: { fontSize: 12, color: '#64748b', fontWeight: '600' },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 12, justifyContent: 'space-between' },
  productCard: { width: '48%', backgroundColor: '#ffffff', borderRadius: 16, marginBottom: 14, padding: 10, elevation: 2, borderWidth: 1, borderColor: '#f1f5f9' },
  cardHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  discountBadge: { backgroundColor: '#e0e7ff', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  discountBadgeText: { fontSize: 9, fontWeight: 'bold', color: '#3730a3' },
  timeTag: { flexDirection: 'row', alignItems: 'center' },
  timeTagText: { fontSize: 9, color: '#64748b', fontWeight: '600' },
  productImage: { width: '100%', height: 110, borderRadius: 12, resizeMode: 'cover', backgroundColor: '#f8fafc' },
  productCardBody: { marginTop: 8 },
  unitBrandRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  unitText: { fontSize: 10, fontWeight: 'bold', color: '#64748b' },
  brandTag: { fontSize: 9, color: '#16a34a', fontWeight: '600', maxWidth: 70 },
  productHindiText: { fontSize: 11, fontWeight: '600', color: '#475569', marginTop: 2 },
  productEngText: { fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginTop: 1, marginBottom: 8 },
  cardBottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mrpStrike: { fontSize: 10, color: '#94a3b8', textDecorationLine: 'line-through' },
  priceTag: { fontSize: 15, fontWeight: 'bold', color: '#0f172a' },
  addButton: { borderWidth: 1.5, borderColor: '#16a34a', backgroundColor: '#f0fdf4', paddingHorizontal: 16, paddingVertical: 5, borderRadius: 8 },
  addButtonText: { color: '#16a34a', fontWeight: 'bold', fontSize: 12 },
  oosBadge: { backgroundColor: '#fee2e2', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  oosBadgeText: { color: '#dc2626', fontWeight: 'bold', fontSize: 10 },
  stepperContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#16a34a', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 4, gap: 8 },
  stepperBtn: { paddingHorizontal: 4 },
  stepperBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },
  stepperVal: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
  screenPadding: { padding: 16 },
  screenTitle: { fontSize: 19, fontWeight: 'bold', color: '#0f172a', marginBottom: 12 },
  categoryGroupCard: { backgroundColor: '#ffffff', borderRadius: 16, padding: 12, marginBottom: 14, elevation: 1, borderWidth: 1, borderColor: '#e2e8f0' },
  categoryGroupHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  categoryGroupImg: { width: 54, height: 54, borderRadius: 12 },
  catTileTitle: { fontSize: 15, fontWeight: 'bold', color: '#0f172a' },
  catTileHindi: { fontSize: 12, color: '#16a34a', fontWeight: '600' },
  catTileSub: { fontSize: 11, color: '#64748b', marginTop: 2 },
  subChipsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  subGridChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6, gap: 6 },
  subChipImg: { width: 18, height: 18, borderRadius: 9 },
  subGridChipText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  servicesBanner: { backgroundColor: '#0f172a', borderRadius: 16, padding: 18, marginBottom: 16 },
  servicesBannerHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  servicesBannerTitle: { color: '#ffffff', fontSize: 19, fontWeight: 'bold' },
  servicesBannerSub: { color: '#94a3b8', fontSize: 12, marginTop: 6 },
  urgentHelplineBtn: { marginTop: 12, backgroundColor: '#dc2626', alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  urgentHelplineBtnText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
  servicesStack: { gap: 14 },
  serviceItemCard: { backgroundColor: '#ffffff', borderRadius: 16, overflow: 'hidden', elevation: 2, borderWidth: 1, borderColor: '#f1f5f9' },
  serviceImage: { width: '100%', height: 140, resizeMode: 'cover' },
  serviceCardContent: { padding: 14 },
  serviceCardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  serviceTypeIconBox: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  serviceTitleText: { fontSize: 15, fontWeight: 'bold', color: '#0f172a' },
  serviceHindiText: { fontSize: 12, color: '#64748b' },
  serviceTagPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  serviceTagPillText: { color: '#ffffff', fontSize: 9, fontWeight: 'bold' },
  serviceDescriptionText: { fontSize: 12, color: '#475569', marginTop: 8, marginBottom: 12 },
  serviceBottomBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  serviceChargeLabel: { fontSize: 13, fontWeight: 'bold', color: '#0f172a' },
  bookServiceButton: { paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  bookServiceButtonText: { color: '#ffffff', fontWeight: 'bold', fontSize: 13 },
  ordersHeaderBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  refreshChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#bbf7d0', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16 },
  refreshChipText: { fontSize: 11, fontWeight: 'bold', color: '#16a34a' },
  subTabsRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  subTabBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 10, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0' },
  subTabBtnActive: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  subTabBtnText: { fontSize: 12, fontWeight: 'bold', color: '#475569' },
  subTabBtnTextActive: { color: '#ffffff' },
  emptyOrdersCard: { backgroundColor: '#ffffff', padding: 30, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#f1f5f9', margin: 12 },
  emptyOrdersTitle: { fontSize: 16, fontWeight: 'bold', color: '#0f172a' },
  emptyOrdersSub: { fontSize: 12, color: '#64748b', textAlign: 'center', marginTop: 6, marginBottom: 16 },
  startShopButton: { backgroundColor: '#16a34a', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10 },
  startShopButtonText: { color: '#ffffff', fontWeight: 'bold', fontSize: 13 },
  orderCardItem: { backgroundColor: '#ffffff', padding: 14, borderRadius: 14, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  orderCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  orderCardId: { fontSize: 14, fontWeight: 'bold', color: '#0f172a' },
  orderCardDate: { fontSize: 10, color: '#94a3b8' },
  trackOrderBadge: { backgroundColor: '#dcfce7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, flexDirection: 'row', alignItems: 'center' },
  trackOrderBadgeText: { fontSize: 10, fontWeight: 'bold', color: '#16a34a' },
  orderCardSlot: { fontSize: 12, color: '#16a34a', fontWeight: '600', marginBottom: 2 },
  orderCardTotal: { fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginBottom: 2 },
  orderCardAddress: { fontSize: 11, color: '#64748b', marginTop: 2 },
  assignedPartnerBox: { flexDirection: 'row', alignItems: 'center', marginTop: 10, padding: 10, backgroundColor: '#f0fdf4', borderRadius: 10, borderWidth: 1, borderColor: '#bbf7d0' },
  assignedPartnerTitle: { fontSize: 12, fontWeight: 'bold', color: '#0f172a' },
  assignedPartnerSub: { fontSize: 11, color: '#15803d', marginTop: 2 },
  callPartnerBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#16a34a', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  supportBanner: { backgroundColor: '#0284c7', borderRadius: 16, padding: 18, marginBottom: 16 },
  supportBannerTitle: { color: '#ffffff', fontSize: 19, fontWeight: 'bold' },
  supportBannerSub: { color: '#e0f2fe', fontSize: 12, marginTop: 4 },
  helplineCard: { backgroundColor: '#ffffff', borderRadius: 14, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  helplineLabel: { fontSize: 11, color: '#64748b', fontWeight: '600' },
  helplineNumber: { fontSize: 15, fontWeight: 'bold', color: '#0f172a', marginTop: 2 },
  helplineButtonsRow: { flexDirection: 'row', gap: 6 },
  callActionButton: { backgroundColor: '#0f172a', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  callActionButtonText: { color: '#ffffff', fontSize: 11, fontWeight: 'bold' },
  whatsappActionButton: { backgroundColor: '#16a34a', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  whatsappActionButtonText: { color: '#ffffff', fontSize: 11, fontWeight: 'bold' },
  stickyCartContainer: { position: 'absolute', bottom: 68, left: 16, right: 16 },
  stickyCartBar: { backgroundColor: '#0b5e28', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 6 },
  stickyCartLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cartCountCircle: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#16a34a', alignItems: 'center', justifyContent: 'center' },
  cartCountCircleText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14 },
  cartTotalPriceText: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
  cartSavingsText: { color: '#86efac', fontSize: 10 },
  stickyCartRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  viewCartButtonText: { color: '#ffffff', fontSize: 14, fontWeight: 'bold' },
  bottomNavContainer: { flexDirection: 'row', backgroundColor: '#ffffff', height: 60, borderTopWidth: 1, borderTopColor: '#e2e8f0', alignItems: 'center', justifyContent: 'space-around' },
  navTabItem: { alignItems: 'center', justifyContent: 'center', paddingVertical: 4 },
  navTabLabel: { fontSize: 10, color: '#64748b', fontWeight: '600', marginTop: 2 },
  navTabLabelActive: { color: '#16a34a', fontWeight: 'bold' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.55)', justifyContent: 'flex-end' },
  drawerCard: { backgroundColor: '#ffffff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '90%' },
  trackingDrawer: { backgroundColor: '#ffffff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  drawerHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  drawerHeading: { fontSize: 18, fontWeight: 'bold', color: '#0f172a', flex: 1 },
  detailHeroImage: { width: 310, height: 210, borderRadius: 16, marginRight: 10, resizeMode: 'cover' },
  detailMetaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  detailTitle: { fontSize: 18, fontWeight: 'bold', color: '#0f172a', marginTop: 4 },
  detailHindi: { fontSize: 13, color: '#16a34a', fontWeight: '600', marginTop: 2 },
  detailUnit: { fontSize: 12, color: '#64748b', marginTop: 4 },
  highlightsBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', padding: 10, borderRadius: 10, marginTop: 10 },
  highlightsText: { fontSize: 12, color: '#15803d', fontWeight: '600', flex: 1 },
  detailDesc: { fontSize: 13, color: '#475569', marginTop: 10, lineHeight: 19 },
  detailPriceFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#e2e8f0' },
  detailPriceBig: { fontSize: 22, fontWeight: 'bold', color: '#0f172a' },
  cartItemsList: { backgroundColor: '#f8fafc', borderRadius: 14, padding: 10, marginBottom: 14 },
  cartItemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  cartItemImage: { width: 44, height: 44, borderRadius: 8 },
  cartItemName: { fontSize: 13, fontWeight: 'bold', color: '#0f172a' },
  cartItemPrice: { fontSize: 11, color: '#64748b' },
  cartQtyStepper: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#ffffff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  cartQtyBtnText: { fontSize: 16, fontWeight: 'bold', color: '#16a34a', paddingHorizontal: 4 },
  cartQtyNumber: { fontSize: 13, fontWeight: 'bold' },
  inputGroupHeading: { fontSize: 13, fontWeight: 'bold', color: '#0f172a', marginTop: 12, marginBottom: 8 },
  slotsRadioList: { gap: 8, marginBottom: 10 },
  slotRadioBox: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#ffffff' },
  slotRadioBoxActive: { borderColor: '#16a34a', backgroundColor: '#f0fdf4' },
  slotRadioText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  slotRadioTextActive: { color: '#16a34a', fontWeight: 'bold' },
  modalTextInput: { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, marginBottom: 10 },
  paymentMethodsList: { gap: 8, marginBottom: 14 },
  paymentMethodCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: '#ffffff' },
  paymentMethodCardActive: { borderColor: '#16a34a', backgroundColor: '#f0fdf4' },
  paymentMethodTitle: { fontSize: 13, fontWeight: 'bold', color: '#0f172a' },
  paymentMethodSub: { fontSize: 11, color: '#64748b' },
  billCard: { backgroundColor: '#f8fafc', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 14 },
  billCardRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  billLabel: { fontSize: 12, color: '#64748b' },
  billValue: { fontSize: 12, fontWeight: 'bold', color: '#0f172a' },
  billCardTotalRow: { borderTopWidth: 1, borderTopColor: '#cbd5e1', paddingTop: 8, marginTop: 4 },
  billTotalLabel: { fontSize: 14, fontWeight: 'bold', color: '#0f172a' },
  billTotalValue: { fontSize: 16, fontWeight: 'bold', color: '#16a34a' },
  submitOrderButton: { backgroundColor: '#16a34a', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 10 },
  submitOrderButtonText: { color: '#ffffff', fontSize: 15, fontWeight: 'bold' },
  gatewayConfirmBox: { backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#bbf7d0', borderRadius: 14, padding: 14, marginBottom: 12 },
  gatewayMethodBadge: { fontSize: 14, fontWeight: 'bold', color: '#0b5e28', marginBottom: 4 },
  gatewayDetailLine: { fontSize: 12, fontWeight: 'bold', color: '#0f172a', marginBottom: 2 },
  gatewayInstruction: { fontSize: 12, color: '#475569', marginTop: 4 },
  upiLaunchButton: { marginTop: 12, backgroundColor: '#16a34a', paddingVertical: 12, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  upiLaunchButtonText: { color: '#ffffff', fontWeight: 'bold', fontSize: 13 },
  trackingIdSub: { fontSize: 12, color: '#16a34a', fontWeight: 'bold' },
  stepperContainer: { paddingVertical: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepCircleIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  stepCircleIconDone: { backgroundColor: '#16a34a' },
  stepCircleIconPending: { backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#cbd5e1' },
  stepConnectingLineDone: { width: 2, height: 18, backgroundColor: '#16a34a', marginLeft: 15, marginVertical: 2 },
  stepConnectingLinePending: { width: 2, height: 18, backgroundColor: '#e2e8f0', marginLeft: 15, marginVertical: 2 },
  stepInfoBox: { flex: 1 },
  stepDoneTitle: { fontSize: 13, fontWeight: 'bold', color: '#0f172a' },
  stepDoneSub: { fontSize: 11, color: '#64748b' },
  stepPendingTitle: { fontSize: 13, fontWeight: '600', color: '#94a3b8' },
  stepPendingSub: { fontSize: 11, color: '#cbd5e1' },
  dispatchHelpBox: { marginTop: 16, backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#bbf7d0', borderRadius: 14, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dispatchHelpTitle: { fontSize: 12, fontWeight: 'bold', color: '#0f172a' },
  dispatchHelpSub: { fontSize: 11, color: '#16a34a', fontWeight: '600' },
  dispatchCallBtn: { backgroundColor: '#16a34a', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  dispatchCallBtnText: { color: '#ffffff', fontSize: 12, fontWeight: 'bold' },
  emergencySwitchContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fef2f2', padding: 12, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#fecaca' },
  emergencySwitchLabel: { fontSize: 13, fontWeight: 'bold', color: '#dc2626' },
  emergencyToggleButton: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 8, backgroundColor: '#cbd5e1' },
  emergencyToggleButtonActive: { backgroundColor: '#dc2626' },
  emergencyToggleText: { color: '#ffffff', fontWeight: 'bold', fontSize: 12 },
  authNoticeText: { fontSize: 12, color: '#475569', backgroundColor: '#f0fdf4', padding: 10, borderRadius: 8, marginBottom: 12 },
  sectionHeaderRowTight: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, marginBottom: 8 },
  autoLocateBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0284c7', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  autoLocateBtnText: { color: '#ffffff', fontSize: 11, fontWeight: 'bold' },
  gpsDetectedTag: { fontSize: 11, color: '#16a34a', fontWeight: '600', marginBottom: 6 },
  savedAddrChip: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, padding: 10, marginRight: 8, width: 175 },
  savedAddrChipActive: { borderColor: '#16a34a', backgroundColor: '#f0fdf4' },
  savedAddrChipLabel: { fontSize: 12, fontWeight: 'bold', color: '#0f172a' },
  savedAddrChipText: { fontSize: 11, color: '#64748b' },
  profileSummaryBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#bbf7d0', padding: 12, borderRadius: 12, marginBottom: 12 },
  logoutChipBtn: { backgroundColor: '#fee2e2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  savedAddrRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, padding: 10, marginBottom: 8 }
});
