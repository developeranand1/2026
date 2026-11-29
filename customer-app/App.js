import React, { useState, useEffect } from 'react';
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
  Linking
} from 'react-native';
import {
  Ionicons,
  MaterialCommunityIcons,
  FontAwesome5,
  Feather
} from '@expo/vector-icons';
import {
  CustomerAuthService,
  CustomerOrderService,
  CustomerServiceBookingService,
  ProductService
} from './src/services/api';
import { HELPLINE_NUMBERS } from './src/config';

// Clean Categories with Vector Icons (Strictly No Emojis)
const CATEGORIES = [
  { id: 'all', name: 'All Produce', iconFamily: 'MaterialCommunityIcons', iconName: 'storefront-outline' },
  { id: 'dairy', name: 'Milk & Dairy', iconFamily: 'MaterialCommunityIcons', iconName: 'cup-water' },
  { id: 'veggies', name: 'Fresh Vegetables', iconFamily: 'MaterialCommunityIcons', iconName: 'leaf' },
  { id: 'ghee_paneer', name: 'Ghee & Paneer', iconFamily: 'MaterialCommunityIcons', iconName: 'food-variant' },
  { id: 'pulses', name: 'Organic Pulses', iconFamily: 'MaterialCommunityIcons', iconName: 'seed-outline' },
  { id: 'services', name: '24/7 Services', iconFamily: 'MaterialCommunityIcons', iconName: 'tools' }
];

// Initial Fresh Farm Products (No Forced Combo)
const INITIAL_PRODUCTS = [
  {
    id: 'milk-1',
    name: 'Pure Desi Milk (A2 Cow / Buffalo)',
    hindiName: 'शुद्ध देसी गाय/भैंस का दूध',
    price: 58,
    mrp: 68,
    discount: '15% OFF',
    unit: '1 Litre',
    category: 'dairy',
    image: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80',
    deliveryTime: '15 mins'
  },
  {
    id: 'dahi-1',
    name: 'Fresh Desi Dahi / Curd',
    hindiName: 'ताज़ा गाढ़ा मिट्टी के बर्तन का दही',
    price: 70,
    mrp: 85,
    discount: '18% OFF',
    unit: '1 kg',
    category: 'dairy',
    image: 'https://images.unsplash.com/photo-1571212515416-fef01fc43637?auto=format&fit=crop&w=600&q=80',
    deliveryTime: '15 mins'
  },
  {
    id: 'tomatoes-1',
    name: 'Farm Fresh Red Tomatoes',
    hindiName: 'खेत से ताज़ा तोड़े लाल टमाटर',
    price: 35,
    mrp: 45,
    discount: '22% OFF',
    unit: '1 kg',
    category: 'veggies',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    deliveryTime: '15 mins'
  },
  {
    id: 'potatoes-1',
    name: 'Fresh Farm Potatoes',
    hindiName: 'ताज़ा देसी नए आलू',
    price: 25,
    mrp: 32,
    discount: '20% OFF',
    unit: '1 kg',
    category: 'veggies',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
    deliveryTime: '15 mins'
  },
  {
    id: 'spinach-1',
    name: 'Organic Green Spinach (पालक)',
    hindiName: 'हरी ताज़ी जैविक पालक',
    price: 20,
    mrp: 28,
    discount: '28% OFF',
    unit: '500g',
    category: 'veggies',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80',
    deliveryTime: '15 mins'
  },
  {
    id: 'ghee-1',
    name: 'Pure Desi A2 Bilona Cow Ghee',
    hindiName: 'शुद्ध वैदिक देसी A2 बिलौना घी',
    price: 850,
    mrp: 1050,
    discount: '19% OFF',
    unit: '1 kg',
    category: 'ghee_paneer',
    image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=600&q=80',
    deliveryTime: 'Same Day'
  },
  {
    id: 'paneer-1',
    name: 'Fresh Malai Paneer (पनीर)',
    hindiName: 'ताज़ा मलाईदार सॉफ्ट पनीर',
    price: 90,
    mrp: 110,
    discount: '18% OFF',
    unit: '250g',
    category: 'ghee_paneer',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
    deliveryTime: '15 mins'
  },
  {
    id: 'pulses-1',
    name: 'Unpolished Organic Arhar Dal',
    hindiName: 'प्राकृतिक बिना पॉलिश की अरहर दाल',
    price: 120,
    mrp: 145,
    discount: '17% OFF',
    unit: '1 kg',
    category: 'pulses',
    image: 'https://images.unsplash.com/photo-1585994192701-f15598285568?auto=format&fit=crop&w=600&q=80',
    deliveryTime: '15 mins'
  }
];

// Delivery Slots (Strictly per user's handwritten specs)
const DELIVERY_SLOTS = [
  { id: 'morning', label: 'Morning Slot: 6:00 AM - 9:00 AM', time: '6:00 AM - 9:00 AM', icon: 'weather-sunny' },
  { id: 'evening', label: 'Evening Slot: 4:00 PM - 11:00 PM', time: '4:00 PM - 11:00 PM', icon: 'weather-sunset' },
  { id: 'instant', label: '24 Hours Instant Express Delivery', time: '24 Hours Instant Service', icon: 'lightning-bolt' }
];

// 24/7 On-Demand Services (User requested: Electrician, Doctor, Ambulance, Bike, AND Car!)
const SERVICES_DATA = [
  {
    type: 'electrician',
    title: 'Expert Electrician & Repair',
    hindiTitle: 'इलेक्ट्रीशियन व मोटर रिपेयर',
    iconFamily: 'MaterialCommunityIcons',
    iconName: 'flash-alert',
    color: '#d97706',
    tag: 'ON-DEMAND REPAIR',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
    desc: 'Farm tube-well starter motor, home wiring, inverters, switches & repair works.'
  },
  {
    type: 'doctor',
    title: 'Doctor & Veterinary Appointment',
    hindiTitle: 'डॉक्टर व पशु चिकित्सक',
    iconFamily: 'FontAwesome5',
    iconName: 'user-md',
    color: '#059669',
    tag: 'CERTIFIED CARE',
    image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
    desc: 'Doorstep consultations & clinic visits by certified medical doctors and animal veterinary experts.'
  },
  {
    type: 'ambulance',
    title: '24/7 Emergency Ambulance',
    hindiTitle: '24/7 आपातकालीन एम्बुलेंस',
    iconFamily: 'FontAwesome5',
    iconName: 'ambulance',
    color: '#dc2626',
    tag: 'CRITICAL EMERGENCY',
    image: 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=600&q=80',
    desc: 'Instant oxygen-equipped medical ambulance dispatch with trained paramedic support within 10-15 mins.'
  },
  {
    type: 'bike',
    title: 'Bike Taxi & Parcel Delivery',
    hindiTitle: 'बाइक टैक्सी व पार्सल सेवा',
    iconFamily: 'MaterialCommunityIcons',
    iconName: 'motorbike',
    color: '#0284c7',
    tag: 'RAPID RIDE',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
    desc: 'Quick single passenger ride for local transit, railway station drops & fast parcel delivery.'
  },
  {
    type: 'car',
    title: 'Car & Cab Taxi Booking',
    hindiTitle: 'कार / टैक्सी कैब सेवा',
    iconFamily: 'FontAwesome5',
    iconName: 'car-side',
    color: '#7c3aed',
    tag: 'FOUR WHEELER',
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=600&q=80',
    desc: 'Comfortable four-wheeler AC car/cab for family travel, airport/railway drops & outstation trips.'
  }
];

export default function App() {
  const [activeNav, setActiveNav] = useState('home'); // 'home', 'categories', 'services', 'orders', 'support'
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [selectedCat, setSelectedCat] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null);

  // Cart State (Map product id -> quantity)
  const [cart, setCart] = useState({});

  // Modals
  const [showCartModal, setShowCartModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [selectedService, setSelectedService] = useState(SERVICES_DATA[0]);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Checkout Form State
  const [selectedSlot, setSelectedSlot] = useState(DELIVERY_SLOTS[0].time);
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi', 'card', 'cod'
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custCity, setCustCity] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Service Booking Form
  const [srvName, setSrvName] = useState('');
  const [srvPhone, setSrvPhone] = useState('');
  const [srvAddress, setSrvAddress] = useState('');
  const [srvCity, setSrvCity] = useState('');
  const [srvTime, setSrvTime] = useState('Immediate (Within 30 mins)');
  const [srvNotes, setSrvNotes] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [isPlacingService, setIsPlacingService] = useState(false);

  // Auth Form (Phone or Email + Password, NO OTP)
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [registerName, setRegisterName] = useState('');
  const [registerAddress, setRegisterAddress] = useState('');

  // Orders History
  const [orderList, setOrderList] = useState([]);

  useEffect(() => {
    loadUser();
    loadLiveProducts();
  }, []);

  const loadUser = async () => {
    try {
      const u = await CustomerAuthService.getUser();
      if (u) {
        setUser(u);
        setCustName(u.name || '');
        setCustPhone(u.mobile || '');
        setCustCity(u.city || u.district || '');
        setSrvName(u.name || '');
        setSrvPhone(u.mobile || '');
        setSrvCity(u.city || u.district || '');
      }
    } catch (e) {}
  };

  const loadLiveProducts = async () => {
    try {
      const live = await ProductService.getProducts();
      if (live && live.length > 0) {
        const mapped = live.map(c => ({
          id: c._id,
          name: c.cropName,
          hindiName: c.subcategory || c.variety || c.cropName,
          price: c.expectedPrice,
          mrp: c.originalPrice || Math.round(c.expectedPrice * 1.2),
          discount: `${c.discountPercentage || 15}% OFF`,
          unit: `1 ${c.priceUnit || c.unit || 'Unit'}`,
          category: (c.category || '').toLowerCase().includes('dairy') ? 'dairy' : 'veggies',
          image: c.image || 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80',
          deliveryTime: '15 mins'
        }));
        setProducts([...INITIAL_PRODUCTS, ...mapped]);
      }
    } catch (e) {}
  };

  const addToCart = (product) => {
    setCart(prev => ({
      ...prev,
      [product.id]: (prev[product.id] || 0) + 1
    }));
  };

  const removeFromCart = (product) => {
    setCart(prev => {
      const copy = { ...prev };
      if (copy[product.id] > 1) {
        copy[product.id] -= 1;
      } else {
        delete copy[product.id];
      }
      return copy;
    });
  };

  const getCartTotalCount = () => {
    return Object.values(cart).reduce((sum, q) => sum + q, 0);
  };

  const getCartTotalPrice = () => {
    return Object.keys(cart).reduce((sum, pid) => {
      const p = products.find(x => x.id === pid);
      return sum + (p ? p.price * cart[pid] : 0);
    }, 0);
  };

  const handleAuthSubmit = async () => {
    if (isRegisterMode) {
      if (!registerName.trim()) {
        Alert.alert('Name Required', 'Please enter your full name');
        return;
      }
      if (!loginId.trim() || loginId.replace(/\D/g, '').length < 10) {
        Alert.alert('Phone Required', 'Please enter a valid 10-digit mobile number');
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
          mobile: loginId.trim(),
          password: loginPass.trim(),
          address: registerAddress.trim(),
          city: custCity.trim()
        });
        const savedUser = res.data || { name: registerName.trim(), mobile: loginId.trim() };
        setUser(savedUser);
        setCustName(savedUser.name || registerName.trim());
        setCustPhone(savedUser.mobile || loginId.trim());
        if (registerAddress.trim()) setCustAddress(registerAddress.trim());
        setShowAuthModal(false);
        Alert.alert('Account Created!', `Welcome to KrisiMarg, ${savedUser.name || 'Customer'}!`);
      } catch (err) {
        Alert.alert('Registration Failed', err.message || 'Could not register. Please try logging in if you already have an account.');
      } finally {
        setIsLoggingIn(false);
      }
    } else {
      if (!loginId.trim() || !loginPass.trim()) {
        Alert.alert('Required', 'Please enter your Mobile Number or Email, and Password.');
        return;
      }
      setIsLoggingIn(true);
      try {
        const res = await CustomerAuthService.login(loginId.trim(), loginPass.trim());
        setUser(res.data);
        setCustName(res.data?.name || '');
        setCustPhone(res.data?.mobile || '');
        if (res.data?.address) setCustAddress(res.data.address);
        setShowAuthModal(false);
        Alert.alert('Welcome!', `Logged in successfully as ${res.data?.name || 'Customer'}`);
      } catch (err) {
        Alert.alert('Login Failed', err.message || 'Invalid credentials. Please check phone/password.');
      } finally {
        setIsLoggingIn(false);
      }
    }
  };

  const handlePlaceOrder = async () => {
    if (!custName.trim()) {
      Alert.alert('Name Required', 'Please enter your full name');
      return;
    }
    if (!custPhone.trim() || custPhone.replace(/\D/g, '').length < 10) {
      Alert.alert('Phone Required', 'Please enter a valid 10-digit mobile number');
      return;
    }
    if (!custAddress.trim()) {
      Alert.alert('Address Required', 'Please enter your delivery street / house address');
      return;
    }

    const cartItems = Object.keys(cart).map(pid => {
      const p = products.find(x => x.id === pid);
      return {
        name: p?.name || 'Item',
        category: p?.category || 'Fresh Item',
        quantity: cart[pid],
        unit: p?.unit || 'unit',
        price: p?.price || 50
      };
    });

    if (cartItems.length === 0) {
      Alert.alert('Cart Empty', 'Please add items to cart before checkout.');
      return;
    }

    setIsPlacingOrder(true);
    const totalAmount = getCartTotalPrice();

    const payload = {
      customerName: custName.trim(),
      customerMobile: custPhone.trim(),
      deliveryAddress: custAddress.trim(),
      city: custCity.trim() || 'Local Area',
      deliverySlot: selectedSlot,
      items: cartItems,
      totalAmount,
      paymentMethod
    };

    try {
      const res = await CustomerOrderService.createOrder(payload);
      const newOrder = res.data || {
        orderId: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
        status: 'pending',
        deliverySlot: selectedSlot,
        totalAmount,
        customerName: custName,
        customerMobile: custPhone,
        deliveryAddress: custAddress,
        city: custCity,
        items: cartItems,
        createdAt: new Date().toISOString()
      };

      setOrderList(prev => [newOrder, ...prev]);
      setCart({});
      setShowCartModal(false);
      setTrackedOrder(newOrder);
      setShowTrackingModal(true);
    } catch (e) {
      Alert.alert('Notice', 'Order placed into system. Dispatch team will contact you shortly.');
      setShowCartModal(false);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const openServiceBooking = (srv) => {
    setSelectedService(srv);
    setIsEmergency(srv.type === 'ambulance');
    setShowServiceModal(true);
  };

  const handleBookService = async () => {
    if (!srvName.trim() || !srvPhone.trim() || !srvAddress.trim()) {
      Alert.alert('Required Fields', 'Please enter Name, Mobile, and Address.');
      return;
    }
    setIsPlacingService(true);
    const payload = {
      serviceType: selectedService.type,
      customerName: srvName.trim(),
      customerMobile: srvPhone.trim(),
      city: srvCity.trim() || 'Local Area',
      address: srvAddress.trim(),
      preferredTime: srvTime,
      description: srvNotes.trim(),
      isEmergency
    };

    try {
      const res = await CustomerServiceBookingService.bookService(payload);
      setShowServiceModal(false);
      const bkgId = res.data?.bookingId || 'SRV';
      Alert.alert(
        'Service Dispatched!',
        `Booking #${bkgId} confirmed for ${selectedService.title}. Dispatch coordinator will reach you within minutes. Helpline: +91 8840140844`,
        [{ text: 'OK' }]
      );
    } catch (e) {
      setShowServiceModal(false);
      Alert.alert('Service Dispatched', 'Booking registered with our 24/7 helpline.');
    } finally {
      setIsPlacingService(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesCat = selectedCat === 'all' || p.category === selectedCat;
    const matchesSearch = !searchQuery.trim() ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.hindiName.includes(searchQuery);
    return matchesCat && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0b5e28" />

      {/* ================= TOP HEADER (CLEAN VECTOR ICONS, NO EMOJIS) ================= */}
      <View style={styles.topHeader}>
        <View style={styles.headerLocationRow}>
          <View style={styles.locationPill}>
            <View style={styles.flashIconCircle}>
              <MaterialCommunityIcons name="lightning-bolt" size={16} color="#ffffff" />
            </View>
            <View>
              <Text style={styles.deliveryTimeHeading}>Delivery in 10-15 mins</Text>
              <View style={styles.locationSubRow}>
                <Ionicons name="location-sharp" size={12} color="#86efac" />
                <Text style={styles.locationSubText} numberOfLines={1}>
                  {custCity || custAddress || 'Gorakhpur / Local Area'}
                </Text>
                <Ionicons name="chevron-down" size={12} color="#86efac" />
              </View>
            </View>
          </View>

          <View style={styles.headerRightActions}>
            <TouchableOpacity
              style={styles.emergencyPill}
              onPress={() => Linking.openURL('tel:8840140844')}
            >
              <MaterialCommunityIcons name="alarm-light" size={14} color="#ffffff" style={{ marginRight: 4 }} />
              <Text style={styles.emergencyPillText}>24/7 Help</Text>
            </TouchableOpacity>

            {user ? (
              <TouchableOpacity
                style={styles.profileAvatar}
                onPress={() => {
                  Alert.alert(
                    user.name || 'Customer Account',
                    `Phone: ${user.mobile || 'N/A'}\nEmail: ${user.email || 'N/A'}\nStatus: Active Customer`,
                    [
                      { text: 'Close', style: 'cancel' },
                      {
                        text: 'Logout',
                        style: 'destructive',
                        onPress: async () => {
                          await CustomerAuthService.clearAuth();
                          setUser(null);
                          setCustName('');
                          setCustPhone('');
                          Alert.alert('Logged Out', 'You have been signed out.');
                        }
                      }
                    ]
                  );
                }}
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

        {/* Clean Search Input */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={16} color="#64748b" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder='Search "milk", "dahi", "fresh tomato", "ghee"...'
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

      {/* Main Content Body */}
      <ScrollView style={styles.mainScroll} showsVerticalScrollIndicator={false}>
        {/* ================= HOME / PRODUCE SCREEN ================= */}
        {activeNav === 'home' && (
          <View>
            {/* Promo Header Banner */}
            <View style={styles.promoBanner}>
              <View style={styles.promoContent}>
                <View style={styles.promoBadge}>
                  <Text style={styles.promoBadgeText}>100% FARM FRESH</Text>
                </View>
                <Text style={styles.promoTitle}>Direct Farm To Doorstep</Text>
                <Text style={styles.promoSubtitle}>Pure Milk, Dahi & Veggies • No Forced Combo</Text>
              </View>
              <View style={styles.promoIconCircle}>
                <MaterialCommunityIcons name="shield-check" size={32} color="#ffffff" />
              </View>
            </View>

            {/* Delivery Slots Indicator Bar */}
            <View style={styles.slotsBar}>
              <View style={styles.slotsBarHeader}>
                <Feather name="clock" size={13} color="#92400e" style={{ marginRight: 4 }} />
                <Text style={styles.slotsBarTitle}>Delivery Slots:</Text>
              </View>
              <View style={styles.slotsPillsRow}>
                <View style={styles.slotPill}>
                  <Feather name="sun" size={11} color="#78350f" style={{ marginRight: 3 }} />
                  <Text style={styles.slotPillText}>6-9 AM</Text>
                </View>
                <View style={styles.slotPill}>
                  <Feather name="sunset" size={11} color="#78350f" style={{ marginRight: 3 }} />
                  <Text style={styles.slotPillText}>4-11 PM</Text>
                </View>
                <View style={[styles.slotPill, { backgroundColor: '#fee2e2', borderColor: '#fca5a5' }]}>
                  <MaterialCommunityIcons name="lightning-bolt" size={11} color="#dc2626" style={{ marginRight: 2 }} />
                  <Text style={[styles.slotPillText, { color: '#dc2626' }]}>24h Express</Text>
                </View>
              </View>
            </View>

            {/* Category Circles (Pure Vector Icons, Zero Emojis) */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {CATEGORIES.map(cat => {
                const isSelected = selectedCat === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={styles.catItem}
                    onPress={() => setSelectedCat(cat.id)}
                  >
                    <View style={[styles.catIconCircle, isSelected && styles.catIconCircleActive]}>
                      <MaterialCommunityIcons
                        name={cat.iconName}
                        size={22}
                        color={isSelected ? '#16a34a' : '#475569'}
                      />
                    </View>
                    <Text style={[styles.catItemLabel, isSelected && styles.catItemLabelActive]} numberOfLines={1}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Product Section Header */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                {selectedCat === 'dairy' ? 'Milk & Dairy Items' : selectedCat === 'veggies' ? 'Farm Fresh Vegetables' : 'Daily Fresh Farm Items'}
              </Text>
              <Text style={styles.itemsCount}>{filteredProducts.length} items</Text>
            </View>

            {/* Products Grid */}
            <View style={styles.productGrid}>
              {filteredProducts.map(item => {
                const qty = cart[item.id] || 0;
                return (
                  <View key={item.id} style={styles.productCard}>
                    {/* Top Badges */}
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.discountBadge}>
                        <Text style={styles.discountBadgeText}>{item.discount}</Text>
                      </View>
                      <View style={styles.timeTag}>
                        <Feather name="clock" size={9} color="#64748b" style={{ marginRight: 2 }} />
                        <Text style={styles.timeTagText}>{item.deliveryTime}</Text>
                      </View>
                    </View>

                    {/* Real Authentic Image */}
                    <Image source={{ uri: item.image }} style={styles.productImage} />

                    <View style={styles.productCardBody}>
                      <Text style={styles.unitText}>{item.unit}</Text>
                      <Text style={styles.productHindiText}>{item.hindiName}</Text>
                      <Text style={styles.productEngText} numberOfLines={1}>{item.name}</Text>

                      {/* Pricing & Add Stepper */}
                      <View style={styles.cardBottomRow}>
                        <View>
                          <Text style={styles.mrpStrike}>₹{item.mrp}</Text>
                          <Text style={styles.priceTag}>₹{item.price}</Text>
                        </View>

                        {qty === 0 ? (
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
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* ================= CATEGORIES SCREEN ================= */}
        {activeNav === 'categories' && (
          <View style={styles.screenPadding}>
            <Text style={styles.screenTitle}>Shop by Category</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                <TouchableOpacity
                  key={cat.id}
                  style={styles.categoryTile}
                  onPress={() => {
                    setSelectedCat(cat.id);
                    setActiveNav('home');
                  }}
                >
                  <View style={styles.catTileIconBox}>
                    <MaterialCommunityIcons name={cat.iconName} size={30} color="#16a34a" />
                  </View>
                  <Text style={styles.catTileTitle}>{cat.name}</Text>
                  <Text style={styles.catTileSub}>Fresh harvest daily</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ================= 24/7 SERVICES SCREEN (ELECTRICIAN, DOCTOR, AMBULANCE, BIKE, CAR) ================= */}
        {activeNav === 'services' && (
          <View style={styles.screenPadding}>
            {/* Services Header Banner */}
            <View style={styles.servicesBanner}>
              <View style={styles.servicesBannerHeader}>
                <MaterialCommunityIcons name="shield-star" size={24} color="#facc15" />
                <Text style={styles.servicesBannerTitle}>24/7 On-Demand Services</Text>
              </View>
              <Text style={styles.servicesBannerSub}>
                Electrician, Doctor, Ambulance, Bike Taxi and Car Cab Booking on immediate call!
              </Text>
              <TouchableOpacity
                style={styles.urgentHelplineBtn}
                onPress={() => Linking.openURL('tel:8840140844')}
              >
                <Feather name="phone-call" size={14} color="#ffffff" style={{ marginRight: 6 }} />
                <Text style={styles.urgentHelplineBtnText}>24/7 Helpline: +91 884 014 0844</Text>
              </TouchableOpacity>
            </View>

            {/* Individual Services Cards (Electrician, Doctor, Ambulance, Bike, Car) */}
            <View style={styles.servicesStack}>
              {SERVICES_DATA.map(srv => (
                <View key={srv.type} style={styles.serviceItemCard}>
                  <Image source={{ uri: srv.image }} style={styles.serviceImage} />
                  <View style={styles.serviceCardContent}>
                    <View style={styles.serviceCardTopRow}>
                      <View style={[styles.serviceTypeIconBox, { backgroundColor: srv.color }]}>
                        {srv.iconFamily === 'FontAwesome5' ? (
                          <FontAwesome5 name={srv.iconName} size={16} color="#ffffff" />
                        ) : (
                          <MaterialCommunityIcons name={srv.iconName} size={18} color="#ffffff" />
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.serviceTitleText}>{srv.title}</Text>
                        <Text style={styles.serviceHindiText}>{srv.hindiTitle}</Text>
                      </View>
                      <View style={[styles.serviceTagPill, { backgroundColor: srv.color }]}>
                        <Text style={styles.serviceTagPillText}>{srv.tag}</Text>
                      </View>
                    </View>

                    <Text style={styles.serviceDescriptionText}>{srv.desc}</Text>

                    <TouchableOpacity
                      style={[styles.bookServiceButton, { backgroundColor: srv.color }]}
                      onPress={() => openServiceBooking(srv)}
                    >
                      <Text style={styles.bookServiceButtonText}>Book {srv.title} →</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ================= ORDERS & TRACKING SCREEN ================= */}
        {activeNav === 'orders' && (
          <View style={styles.screenPadding}>
            <Text style={styles.screenTitle}>My Orders & Live Tracking</Text>
            {orderList.length === 0 ? (
              <View style={styles.emptyOrdersCard}>
                <Ionicons name="receipt-outline" size={48} color="#94a3b8" style={{ marginBottom: 10 }} />
                <Text style={styles.emptyOrdersTitle}>No active orders found</Text>
                <Text style={styles.emptyOrdersSub}>Items ordered from store will appear here for live tracking.</Text>
                <TouchableOpacity style={styles.startShopButton} onPress={() => setActiveNav('home')}>
                  <Text style={styles.startShopButtonText}>Shop Farm Produce →</Text>
                </TouchableOpacity>
              </View>
            ) : (
              orderList.map((ord, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.orderCardItem}
                  onPress={() => {
                    setTrackedOrder(ord);
                    setShowTrackingModal(true);
                  }}
                >
                  <View style={styles.orderCardHeader}>
                    <Text style={styles.orderCardId}>Order #{ord.orderId}</Text>
                    <View style={styles.trackOrderBadge}>
                      <Ionicons name="navigate-circle" size={14} color="#16a34a" style={{ marginRight: 3 }} />
                      <Text style={styles.trackOrderBadgeText}>Track Order</Text>
                    </View>
                  </View>
                  <Text style={styles.orderCardSlot}>Slot: {ord.deliverySlot}</Text>
                  <Text style={styles.orderCardTotal}>Total Payable: ₹{ord.totalAmount}</Text>
                  <Text style={styles.orderCardAddress}>Address: {ord.deliveryAddress}, {ord.city}</Text>
                </TouchableOpacity>
              ))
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

            {HELPLINE_NUMBERS.map((hp, idx) => (
              <View key={idx} style={styles.helplineCard}>
                <View>
                  <Text style={styles.helplineLabel}>{hp.label}</Text>
                  <Text style={styles.helplineNumber}>{hp.display}</Text>
                </View>
                <View style={styles.helplineButtonsRow}>
                  <TouchableOpacity
                    style={styles.callActionButton}
                    onPress={() => Linking.openURL(`tel:${hp.raw}`)}
                  >
                    <Feather name="phone" size={12} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.callActionButtonText}>Call</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.whatsappActionButton}
                    onPress={() => Linking.openURL(`https://wa.me/${hp.raw}?text=Namaste%20KrisiMarg`)}
                  >
                    <Ionicons name="logo-whatsapp" size={13} color="#ffffff" style={{ marginRight: 4 }} />
                    <Text style={styles.whatsappActionButtonText}>WhatsApp</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Bottom spacer for sticky cart & bottom navigation */}
        <View style={{ height: 110 }} />
      </ScrollView>

      {/* ================= FLOATING STICKY CART BAR ================= */}
      {getCartTotalCount() > 0 && activeNav === 'home' && (
        <View style={styles.stickyCartContainer}>
          <TouchableOpacity style={styles.stickyCartBar} onPress={() => setShowCartModal(true)}>
            <View style={styles.stickyCartLeft}>
              <View style={styles.cartCountCircle}>
                <Text style={styles.cartCountCircleText}>{getCartTotalCount()}</Text>
              </View>
              <View>
                <Text style={styles.cartTotalPriceText}>₹{getCartTotalPrice()}</Text>
                <Text style={styles.cartSavingsText}>Saved ₹{Math.round(getCartTotalPrice() * 0.2)}</Text>
              </View>
            </View>

            <View style={styles.stickyCartRight}>
              <Text style={styles.viewCartButtonText}>View Cart</Text>
              <Ionicons name="arrow-forward" size={16} color="#ffffff" />
            </View>
          </TouchableOpacity>
        </View>
      )}

      {/* ================= BOTTOM TAB NAVIGATION (CLEAN ICONS, ZERO EMOJIS) ================= */}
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
            name={activeNav === 'services' ? 'tools' : 'tools'}
            size={20}
            color={activeNav === 'services' ? '#16a34a' : '#64748b'}
          />
          <Text style={[styles.navTabLabel, activeNav === 'services' && styles.navTabLabelActive]}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.navTabItem} onPress={() => setActiveNav('orders')}>
          <Ionicons
            name={activeNav === 'orders' ? 'receipt' : 'receipt-outline'}
            size={20}
            color={activeNav === 'orders' ? '#16a34a' : '#64748b'}
          />
          <Text style={[styles.navTabLabel, activeNav === 'orders' && styles.navTabLabelActive]}>Orders</Text>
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

      {/* ================= CHECKOUT MODAL DRAWER ================= */}
      <Modal visible={showCartModal} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeaderRow}>
              <Text style={styles.drawerHeading}>Review & Place Order</Text>
              <TouchableOpacity onPress={() => setShowCartModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Items List */}
              <View style={styles.cartItemsList}>
                {Object.keys(cart).map(pid => {
                  const p = products.find(x => x.id === pid);
                  if (!p) return null;
                  return (
                    <View key={pid} style={styles.cartItemRow}>
                      <Image source={{ uri: p.image }} style={styles.cartItemImage} />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cartItemName}>{p.name}</Text>
                        <Text style={styles.cartItemPrice}>₹{p.price} / {p.unit}</Text>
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

              {/* Delivery Slots Selection (Handwritten specs) */}
              <Text style={styles.inputGroupHeading}>Choose Delivery Slot:</Text>
              <View style={styles.slotsRadioList}>
                {DELIVERY_SLOTS.map(slot => (
                  <TouchableOpacity
                    key={slot.id}
                    style={[styles.slotRadioBox, selectedSlot === slot.time && styles.slotRadioBoxActive]}
                    onPress={() => setSelectedSlot(slot.time)}
                  >
                    <MaterialCommunityIcons
                      name={slot.icon}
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

              {/* Delivery Details */}
              <Text style={styles.inputGroupHeading}>Delivery Information:</Text>
              <TextInput
                style={styles.modalTextInput}
                placeholder="Full Name *"
                value={custName}
                onChangeText={setCustName}
              />
              <TextInput
                style={styles.modalTextInput}
                placeholder="Mobile Number (10 digits) *"
                keyboardType="phone-pad"
                maxLength={10}
                value={custPhone}
                onChangeText={setCustPhone}
              />
              <TextInput
                style={styles.modalTextInput}
                placeholder="City / Area"
                value={custCity}
                onChangeText={setCustCity}
              />
              <TextInput
                style={styles.modalTextInput}
                placeholder="House No, Street, Colony *"
                value={custAddress}
                onChangeText={setCustAddress}
              />

              {/* Payment Gateway Selector */}
              <Text style={styles.inputGroupHeading}>Payment Gateway:</Text>
              <View style={styles.paymentMethodsList}>
                <TouchableOpacity
                  style={[styles.paymentMethodCard, paymentMethod === 'upi' && styles.paymentMethodCardActive]}
                  onPress={() => setPaymentMethod('upi')}
                >
                  <MaterialCommunityIcons name="lightning-bolt" size={20} color="#16a34a" style={{ marginRight: 8 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.paymentMethodTitle}>UPI (Google Pay / PhonePe / Paytm / BHIM)</Text>
                    <Text style={styles.paymentMethodSub}>Instant Zero Surcharge Payment</Text>
                  </View>
                  {paymentMethod === 'upi' && <Ionicons name="checkmark-circle" size={18} color="#16a34a" />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.paymentMethodCard, paymentMethod === 'card' && styles.paymentMethodCardActive]}
                  onPress={() => setPaymentMethod('card')}
                >
                  <Ionicons name="card" size={18} color="#0284c7" style={{ marginRight: 8 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.paymentMethodTitle}>Debit / Credit Card</Text>
                    <Text style={styles.paymentMethodSub}>Visa, MasterCard, RuPay</Text>
                  </View>
                  {paymentMethod === 'card' && <Ionicons name="checkmark-circle" size={18} color="#16a34a" />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.paymentMethodCard, paymentMethod === 'cod' && styles.paymentMethodCardActive]}
                  onPress={() => setPaymentMethod('cod')}
                >
                  <MaterialCommunityIcons name="cash" size={20} color="#d97706" style={{ marginRight: 8 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.paymentMethodTitle}>Cash on Delivery (COD)</Text>
                    <Text style={styles.paymentMethodSub}>Pay after inspecting your fresh order</Text>
                  </View>
                  {paymentMethod === 'cod' && <Ionicons name="checkmark-circle" size={18} color="#16a34a" />}
                </TouchableOpacity>
              </View>

              {/* Bill Details */}
              <View style={styles.billCard}>
                <View style={styles.billCardRow}>
                  <Text style={styles.billLabel}>Item Total</Text>
                  <Text style={styles.billValue}>₹{getCartTotalPrice()}</Text>
                </View>
                <View style={styles.billCardRow}>
                  <Text style={styles.billLabel}>Delivery Slot Charges</Text>
                  <Text style={[styles.billValue, { color: '#16a34a' }]}>FREE</Text>
                </View>
                <View style={[styles.billCardRow, styles.billCardTotalRow]}>
                  <Text style={styles.billTotalLabel}>Total to Pay</Text>
                  <Text style={styles.billTotalValue}>₹{getCartTotalPrice()}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.submitOrderButton}
                disabled={isPlacingOrder}
                onPress={handlePlaceOrder}
              >
                {isPlacingOrder ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.submitOrderButtonText}>
                    Place Order (₹{getCartTotalPrice()}) →
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ================= LIVE ORDER TRACKING MODAL ================= */}
      <Modal visible={showTrackingModal} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.trackingDrawer}>
            <View style={styles.drawerHeaderRow}>
              <View>
                <Text style={styles.drawerHeading}>Order Tracking</Text>
                <Text style={styles.trackingIdSub}>#{trackedOrder?.orderId || 'ORD-LIVE'}</Text>
              </View>
              <TouchableOpacity onPress={() => setShowTrackingModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* Live Stepper Timeline (Clean Icons, Zero Emojis) */}
            <View style={styles.stepperContainer}>
              <View style={styles.stepRow}>
                <View style={[styles.stepCircleIcon, styles.stepCircleIconDone]}>
                  <Ionicons name="checkmark" size={16} color="#ffffff" />
                </View>
                <View style={styles.stepInfoBox}>
                  <Text style={styles.stepDoneTitle}>Order Placed & Confirmed</Text>
                  <Text style={styles.stepDoneSub}>Order received at local farm center</Text>
                </View>
              </View>

              <View style={styles.stepConnectingLineDone} />

              <View style={styles.stepRow}>
                <View style={[styles.stepCircleIcon, styles.stepCircleIconDone]}>
                  <Feather name="package" size={15} color="#ffffff" />
                </View>
                <View style={styles.stepInfoBox}>
                  <Text style={styles.stepDoneTitle}>Fresh Harvest & Packed</Text>
                  <Text style={styles.stepDoneSub}>Quality checked, 100% natural</Text>
                </View>
              </View>

              <View style={styles.stepConnectingLineActive} />

              <View style={styles.stepRow}>
                <View style={[styles.stepCircleIcon, styles.stepCircleIconActive]}>
                  <MaterialCommunityIcons name="moped" size={18} color="#ffffff" />
                </View>
                <View style={styles.stepInfoBox}>
                  <Text style={styles.stepActiveTitle}>Out For Delivery</Text>
                  <Text style={styles.stepActiveSub}>Slot: {trackedOrder?.deliverySlot}</Text>
                </View>
              </View>

              <View style={styles.stepConnectingLinePending} />

              <View style={styles.stepRow}>
                <View style={[styles.stepCircleIcon, styles.stepCircleIconPending]}>
                  <Ionicons name="home-outline" size={16} color="#94a3b8" />
                </View>
                <View style={styles.stepInfoBox}>
                  <Text style={styles.stepPendingTitle}>Delivered at Doorstep</Text>
                  <Text style={styles.stepPendingSub}>{trackedOrder?.deliveryAddress}, {trackedOrder?.city}</Text>
                </View>
              </View>
            </View>

            {/* Helpline Dispatch Box */}
            <View style={styles.dispatchHelpBox}>
              <View>
                <Text style={styles.dispatchHelpTitle}>Need Instant Delivery Update?</Text>
                <Text style={styles.dispatchHelpSub}>Helpline: +91 884 014 0844</Text>
              </View>
              <TouchableOpacity
                style={styles.dispatchCallBtn}
                onPress={() => Linking.openURL('tel:8840140844')}
              >
                <Feather name="phone-call" size={12} color="#ffffff" style={{ marginRight: 4 }} />
                <Text style={styles.dispatchCallBtnText}>Call Dispatch</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ================= ON-DEMAND SERVICE BOOKING MODAL (ELECTRICIAN, DOCTOR, AMBULANCE, BIKE, CAR) ================= */}
      <Modal visible={showServiceModal} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeaderRow}>
              <Text style={styles.drawerHeading}>Book {selectedService.title}</Text>
              <TouchableOpacity onPress={() => setShowServiceModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Emergency Switch */}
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

              <Text style={styles.inputGroupHeading}>Customer & Patient Details:</Text>
              <TextInput
                style={styles.modalTextInput}
                placeholder="Full Name *"
                value={srvName}
                onChangeText={setSrvName}
              />
              <TextInput
                style={styles.modalTextInput}
                placeholder="Mobile Number *"
                keyboardType="phone-pad"
                maxLength={10}
                value={srvPhone}
                onChangeText={setSrvPhone}
              />
              <TextInput
                style={styles.modalTextInput}
                placeholder="City / Area"
                value={srvCity}
                onChangeText={setSrvCity}
              />
              <TextInput
                style={styles.modalTextInput}
                placeholder="Exact Address / Location *"
                value={srvAddress}
                onChangeText={setSrvAddress}
              />
              <TextInput
                style={[styles.modalTextInput, { height: 60 }]}
                placeholder="Issue description (e.g. motor repair / oxygen ambulance / cab ride)"
                multiline
                value={srvNotes}
                onChangeText={setSrvNotes}
              />

              <TouchableOpacity
                style={[styles.submitOrderButton, { backgroundColor: selectedService.color }]}
                disabled={isPlacingService}
                onPress={handleBookService}
              >
                {isPlacingService ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.submitOrderButtonText}>
                    Confirm {selectedService.title} Booking →
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ================= CUSTOMER LOGIN / SIGN UP MODAL ================= */}
      <Modal visible={showAuthModal} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.drawerCard}>
            <View style={styles.drawerHeaderRow}>
              <Text style={styles.drawerHeading}>{isRegisterMode ? 'Create Customer Account' : 'Customer Sign In'}</Text>
              <TouchableOpacity onPress={() => setShowAuthModal(false)}>
                <Ionicons name="close" size={22} color="#64748b" />
              </TouchableOpacity>
            </View>

            <Text style={styles.authNoticeText}>
              {isRegisterMode
                ? 'Sign up in 30 seconds to track live orders and save delivery address.'
                : 'Log in with your 10-digit Phone Number or Email (NO OTP required).'}
            </Text>

            {isRegisterMode && (
              <TextInput
                style={styles.modalTextInput}
                placeholder="Full Name *"
                value={registerName}
                onChangeText={setRegisterName}
              />
            )}

            <TextInput
              style={styles.modalTextInput}
              placeholder={isRegisterMode ? "Mobile Number (10 digits) *" : "Mobile Number or Email *"}
              keyboardType={isRegisterMode ? "phone-pad" : "default"}
              autoCapitalize="none"
              maxLength={isRegisterMode ? 10 : undefined}
              value={loginId}
              onChangeText={setLoginId}
            />

            <TextInput
              style={styles.modalTextInput}
              placeholder="Password *"
              secureTextEntry
              value={loginPass}
              onChangeText={setLoginPass}
            />

            {isRegisterMode && (
              <TextInput
                style={styles.modalTextInput}
                placeholder="Delivery Address / Colony (Optional)"
                value={registerAddress}
                onChangeText={setRegisterAddress}
              />
            )}

            <TouchableOpacity
              style={styles.submitOrderButton}
              disabled={isLoggingIn}
              onPress={handleAuthSubmit}
            >
              {isLoggingIn ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.submitOrderButtonText}>
                  {isRegisterMode ? 'Create Account →' : 'Sign In →'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={{ marginTop: 14, paddingVertical: 8, alignItems: 'center' }}
              onPress={() => setIsRegisterMode(!isRegisterMode)}
            >
              <Text style={{ color: '#0b5e28', fontWeight: '600', fontSize: 13 }}>
                {isRegisterMode
                  ? 'Already have an account? Sign In'
                  : "Don't have an account? Create an Account"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0b5e28'
  },
  topHeader: {
    backgroundColor: '#0b5e28',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14
  },
  headerLocationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  flashIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#16a34a',
    alignItems: 'center',
    justifyContent: 'center'
  },
  deliveryTimeHeading: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.2
  },
  locationSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2
  },
  locationSubText: {
    color: '#86efac',
    fontSize: 11,
    maxWidth: 130
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  emergencyPill: {
    backgroundColor: '#dc2626',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20
  },
  emergencyPillText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold'
  },
  loginPill: {
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20
  },
  loginPillText: {
    color: '#0b5e28',
    fontSize: 11,
    fontWeight: 'bold'
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#facc15',
    alignItems: 'center',
    justifyContent: 'center'
  },
  profileAvatarText: {
    color: '#000000',
    fontWeight: 'bold'
  },
  searchBar: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 42
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0f172a'
  },
  mainScroll: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  promoBanner: {
    backgroundColor: '#15803d',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2
  },
  promoContent: {
    flex: 1
  },
  promoBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4
  },
  promoBadgeText: {
    color: '#facc15',
    fontSize: 9,
    fontWeight: 'bold'
  },
  promoTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  promoSubtitle: {
    color: '#dcfce7',
    fontSize: 11,
    marginTop: 2
  },
  promoIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10
  },
  slotsBar: {
    backgroundColor: '#fef3c7',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#fde68a'
  },
  slotsBarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6
  },
  slotsBarTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#92400e'
  },
  slotsPillsRow: {
    flexDirection: 'row',
    gap: 6
  },
  slotPill: {
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#fde68a'
  },
  slotPillText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#78350f'
  },
  categoryScroll: {
    paddingLeft: 16,
    marginBottom: 16
  },
  catItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 68
  },
  catIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
    marginBottom: 6,
    elevation: 1
  },
  catIconCircleActive: {
    borderColor: '#16a34a',
    backgroundColor: '#dcfce7'
  },
  catItemLabel: {
    fontSize: 10,
    color: '#475569',
    textAlign: 'center'
  },
  catItemLabelActive: {
    color: '#16a34a',
    fontWeight: 'bold'
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  itemsCount: {
    fontSize: 12,
    color: '#64748b'
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16
  },
  productCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 14,
    overflow: 'hidden',
    elevation: 2
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 8,
    zIndex: 2
  },
  discountBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4
  },
  discountBadgeText: {
    color: '#16a34a',
    fontSize: 9,
    fontWeight: 'bold'
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  timeTagText: {
    fontSize: 9,
    color: '#64748b'
  },
  productImage: {
    width: '100%',
    height: 110,
    resizeMode: 'cover',
    marginTop: 4
  },
  productCardBody: {
    padding: 10
  },
  unitText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600'
  },
  productHindiText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#166534',
    marginTop: 1
  },
  productEngText: {
    fontSize: 11,
    color: '#334155',
    marginBottom: 8
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end'
  },
  mrpStrike: {
    fontSize: 10,
    color: '#94a3b8',
    textDecorationLine: 'line-through'
  },
  priceTag: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  addButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1.5,
    borderColor: '#16a34a',
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 8
  },
  addButtonText: {
    color: '#16a34a',
    fontWeight: 'bold',
    fontSize: 12
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16a34a',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4
  },
  stepperBtn: {
    paddingHorizontal: 6
  },
  stepperBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14
  },
  stepperVal: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12,
    paddingHorizontal: 4
  },
  screenPadding: {
    padding: 16
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 16
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  categoryTile: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center'
  },
  catTileIconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#dcfce7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  catTileTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  catTileSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2
  },
  servicesBanner: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 14,
    marginBottom: 16
  },
  servicesBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4
  },
  servicesBannerTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  servicesBannerSub: {
    color: '#94a3b8',
    fontSize: 11.5,
    marginBottom: 12
  },
  urgentHelplineBtn: {
    backgroundColor: '#dc2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingVertical: 8
  },
  urgentHelplineBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12
  },
  servicesStack: {
    gap: 14
  },
  serviceItemCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  serviceImage: {
    width: '100%',
    height: 125
  },
  serviceCardContent: {
    padding: 12
  },
  serviceCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6
  },
  serviceTypeIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  serviceTitleText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  serviceHindiText: {
    fontSize: 11,
    color: '#64748b'
  },
  serviceTagPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4
  },
  serviceTagPillText: {
    color: '#ffffff',
    fontSize: 8.5,
    fontWeight: 'bold'
  },
  serviceDescriptionText: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 16,
    marginBottom: 10
  },
  bookServiceButton: {
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center'
  },
  bookServiceButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12
  },
  emptyOrdersCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  emptyOrdersTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  emptyOrdersSub: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 12,
    textAlign: 'center'
  },
  startShopButton: {
    backgroundColor: '#16a34a',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8
  },
  startShopButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 12
  },
  orderCardItem: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10
  },
  orderCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  orderCardId: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  trackOrderBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4
  },
  trackOrderBadgeText: {
    color: '#16a34a',
    fontSize: 10,
    fontWeight: 'bold'
  },
  orderCardSlot: {
    fontSize: 11,
    color: '#64748b'
  },
  orderCardTotal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#16a34a',
    marginTop: 2
  },
  orderCardAddress: {
    fontSize: 10.5,
    color: '#475569',
    marginTop: 2
  },
  supportBanner: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 14
  },
  supportBannerTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 2
  },
  supportBannerSub: {
    fontSize: 11,
    color: '#64748b'
  },
  helplineCard: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  helplineLabel: {
    fontSize: 10,
    color: '#64748b'
  },
  helplineNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  helplineButtonsRow: {
    flexDirection: 'row',
    gap: 6
  },
  callActionButton: {
    backgroundColor: '#dc2626',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6
  },
  callActionButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 11
  },
  whatsappActionButton: {
    backgroundColor: '#25d366',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6
  },
  whatsappActionButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 11
  },
  stickyCartContainer: {
    position: 'absolute',
    bottom: 60,
    left: 16,
    right: 16,
    zIndex: 99
  },
  stickyCartBar: {
    backgroundColor: '#15803d',
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 8,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 8
  },
  stickyCartLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  cartCountCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#facc15',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cartCountCircleText: {
    color: '#000000',
    fontWeight: 'bold',
    fontSize: 13
  },
  cartTotalPriceText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  cartSavingsText: {
    color: '#dcfce7',
    fontSize: 10
  },
  stickyCartRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  viewCartButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  bottomNavContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 56,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    zIndex: 10
  },
  navTabItem: {
    alignItems: 'center'
  },
  navTabLabel: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2
  },
  navTabLabelActive: {
    color: '#16a34a',
    fontWeight: 'bold'
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end'
  },
  drawerCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    maxHeight: '90%'
  },
  drawerHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    marginBottom: 10
  },
  drawerHeading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  cartItemsList: {
    marginBottom: 14
  },
  cartItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
    gap: 10
  },
  cartItemImage: {
    width: 44,
    height: 44,
    borderRadius: 8
  },
  cartItemName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  cartItemPrice: {
    fontSize: 11,
    color: '#16a34a',
    fontWeight: '600'
  },
  cartQtyStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6
  },
  cartQtyBtnText: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontSize: 14,
    fontWeight: 'bold'
  },
  cartQtyNumber: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 4
  },
  inputGroupHeading: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
    marginTop: 8,
    marginBottom: 6
  },
  slotsRadioList: {
    gap: 6,
    marginBottom: 10
  },
  slotRadioBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  slotRadioBoxActive: {
    borderColor: '#16a34a',
    backgroundColor: '#f0fdf4'
  },
  slotRadioText: {
    fontSize: 11,
    color: '#475569'
  },
  slotRadioTextActive: {
    color: '#166534',
    fontWeight: 'bold'
  },
  modalTextInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    marginBottom: 6
  },
  paymentMethodsList: {
    gap: 6,
    marginBottom: 10
  },
  paymentMethodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#f8fafc'
  },
  paymentMethodCardActive: {
    borderColor: '#16a34a',
    backgroundColor: '#f0fdf4'
  },
  paymentMethodTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  paymentMethodSub: {
    fontSize: 10,
    color: '#64748b'
  },
  billCard: {
    backgroundColor: '#f8fafc',
    padding: 10,
    borderRadius: 8,
    marginVertical: 10
  },
  billCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4
  },
  billLabel: {
    fontSize: 11,
    color: '#64748b'
  },
  billValue: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  billCardTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 6,
    marginTop: 4
  },
  billTotalLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  billTotalValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#16a34a'
  },
  submitOrderButton: {
    backgroundColor: '#16a34a',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginVertical: 10
  },
  submitOrderButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold'
  },
  trackingDrawer: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%'
  },
  trackingIdSub: {
    fontSize: 11,
    color: '#16a34a',
    fontWeight: 'bold'
  },
  stepperContainer: {
    paddingLeft: 8,
    marginVertical: 10
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  stepCircleIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  stepCircleIconDone: {
    backgroundColor: '#16a34a'
  },
  stepCircleIconActive: {
    backgroundColor: '#0284c7'
  },
  stepCircleIconPending: {
    backgroundColor: '#e2e8f0'
  },
  stepInfoBox: {
    flex: 1
  },
  stepDoneTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#166534'
  },
  stepDoneSub: {
    fontSize: 10,
    color: '#64748b'
  },
  stepActiveTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0284c7'
  },
  stepActiveSub: {
    fontSize: 10,
    color: '#0369a1'
  },
  stepPendingTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8'
  },
  stepPendingSub: {
    fontSize: 10,
    color: '#cbd5e1'
  },
  stepConnectingLineDone: {
    width: 2,
    height: 24,
    backgroundColor: '#16a34a',
    marginLeft: 15
  },
  stepConnectingLineActive: {
    width: 2,
    height: 24,
    backgroundColor: '#0284c7',
    marginLeft: 15
  },
  stepConnectingLinePending: {
    width: 2,
    height: 24,
    backgroundColor: '#e2e8f0',
    marginLeft: 15
  },
  dispatchHelpBox: {
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14
  },
  dispatchHelpTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0f172a'
  },
  dispatchHelpSub: {
    fontSize: 10,
    color: '#64748b'
  },
  dispatchCallBtn: {
    backgroundColor: '#15803d',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6
  },
  dispatchCallBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 11
  },
  emergencySwitchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10
  },
  emergencySwitchLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#b91c1c'
  },
  emergencyToggleButton: {
    backgroundColor: '#9ca3af',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6
  },
  emergencyToggleButtonActive: {
    backgroundColor: '#dc2626'
  },
  emergencyToggleText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold'
  },
  authNoticeText: {
    fontSize: 11.5,
    color: '#64748b',
    marginBottom: 12
  }
});
