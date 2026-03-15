import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { theme } from '../../constants/theme';
import api from '../../services/api';

const SERVICES = [
  { id: 'cleaning', name: 'Teeth Cleaning', icon: '🦷', price: 80, duration: '30 min' },
  { id: 'whitening', name: 'Teeth Whitening', icon: '✨', price: 200, duration: '60 min' },
  { id: 'filling', name: 'Dental Filling', icon: '🔧', price: 150, duration: '45 min' },
  { id: 'crown', name: 'Dental Crown', icon: '👑', price: 800, duration: '90 min' },
  { id: 'braces', name: 'Braces Consultation', icon: '📐', price: 100, duration: '45 min' },
  { id: 'rootcanal', name: 'Root Canal', icon: '🏥', price: 600, duration: '120 min' },
  { id: 'extraction', name: 'Tooth Extraction', icon: '🔨', price: 250, duration: '60 min' },
  { id: 'checkup', name: 'General Checkup', icon: '📋', price: 60, duration: '20 min' },
];

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
];

export default function BookScreen() {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [selectedDentist, setSelectedDentist] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [dentists, setDentists] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [dates, setDates] = useState<{ date: string; day: string; dayNum: string; month: string }[]>([]);

  useEffect(() => {
    fetchDentists();
    generateDates();
  }, []);

  const fetchDentists = async () => {
    try {
      const data = await api.getDentists();
      setDentists(data.dentists);
    } catch (error) {
      console.error('Error fetching dentists:', error);
    }
  };

  const generateDates = () => {
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      result.push({
        date: d.toISOString().split('T')[0],
        day: daysOfWeek[d.getDay()],
        dayNum: d.getDate().toString(),
        month: months[d.getMonth()],
      });
    }
    setDates(result);
  };

  const getSelectedServiceInfo = () => {
    return SERVICES.find((s) => s.id === selectedService);
  };

  const formatTime = (time: string) => {
    const [h, m] = time.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${m} ${ampm}`;
  };

  const handleBook = async () => {
    const serviceInfo = getSelectedServiceInfo();
    if (!serviceInfo || !selectedDate || !selectedTime) {
      Alert.alert('Error', 'Please complete all steps.');
      return;
    }

    setLoading(true);
    try {
      const appointmentData = await api.bookAppointment({
        dentist_id: selectedDentist || undefined,
        service: serviceInfo.name,
        date: selectedDate,
        time: selectedTime + ':00',
        notes: notes || undefined,
      });

      // Process advance payment (10% deposit)
      const advanceAmount = Math.ceil(serviceInfo.price * 0.1);
      await api.makePayment(appointmentData.appointment.id, advanceAmount, 'card');

      Alert.alert(
        '✅ Booking Confirmed!',
        `Your ${serviceInfo.name} appointment is booked for ${selectedDate} at ${formatTime(selectedTime)}.\n\nAdvance payment of $${advanceAmount} has been processed.\n\nYou'll receive reminders on the day and 1 hour before!`,
        [{ text: 'Great!', onPress: () => router.push('/(user)/appointments') }]
      );
    } catch (error: any) {
      Alert.alert('Booking Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <View>
      <Text style={styles.stepTitle}>Choose a Service</Text>
      <Text style={styles.stepSubtitle}>Select the treatment you need</Text>
      <View style={styles.servicesGrid}>
        {SERVICES.map((service) => (
          <TouchableOpacity
            key={service.id}
            style={[
              styles.serviceCard,
              selectedService === service.id && styles.serviceCardSelected,
            ]}
            onPress={() => setSelectedService(service.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.serviceIcon}>{service.icon}</Text>
            <Text style={[styles.serviceName, selectedService === service.id && styles.serviceNameSelected]}>
              {service.name}
            </Text>
            <Text style={styles.servicePrice}>${service.price}</Text>
            <Text style={styles.serviceDuration}>{service.duration}</Text>
            {selectedService === service.id && (
              <View style={styles.selectedCheck}>
                <Ionicons name="checkmark-circle" size={22} color={theme.colors.primary} />
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Text style={styles.stepTitle}>Pick a Date</Text>
      <Text style={styles.stepSubtitle}>Next 14 days available</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
        {dates.map((d) => (
          <TouchableOpacity
            key={d.date}
            style={[styles.dateCard, selectedDate === d.date && styles.dateCardSelected]}
            onPress={() => setSelectedDate(d.date)}
            activeOpacity={0.7}
          >
            <Text style={[styles.dateDay, selectedDate === d.date && styles.dateDaySelected]}>{d.day}</Text>
            <Text style={[styles.dateDayNum, selectedDate === d.date && styles.dateDayNumSelected]}>{d.dayNum}</Text>
            <Text style={[styles.dateMonth, selectedDate === d.date && styles.dateMonthSelected]}>{d.month}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={[styles.stepTitle, { marginTop: theme.spacing.lg }]}>Select Time</Text>
      <View style={styles.timeSlotsGrid}>
        {TIME_SLOTS.map((time) => (
          <TouchableOpacity
            key={time}
            style={[styles.timeSlot, selectedTime === time && styles.timeSlotSelected]}
            onPress={() => setSelectedTime(time)}
            activeOpacity={0.7}
          >
            <Text style={[styles.timeText, selectedTime === time && styles.timeTextSelected]}>
              {formatTime(time)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep3 = () => {
    const serviceInfo = getSelectedServiceInfo();
    const advanceAmount = serviceInfo ? Math.ceil(serviceInfo.price * 0.1) : 0;

    return (
      <View>
        <Text style={styles.stepTitle}>Confirm Booking</Text>
        <Text style={styles.stepSubtitle}>Review your appointment details</Text>

        {dentists.length > 0 && (
          <View style={styles.dentistSection}>
            <Text style={styles.fieldLabel}>Select Dentist (Optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {dentists.map((d) => (
                <TouchableOpacity
                  key={d.id}
                  style={[styles.dentistCard, selectedDentist === d.id && styles.dentistCardSelected]}
                  onPress={() => setSelectedDentist(selectedDentist === d.id ? null : d.id)}
                >
                  <View style={styles.dentistAvatar}>
                    <Ionicons name="person" size={24} color={theme.colors.primary} />
                  </View>
                  <Text style={styles.dentistName}>Dr. {d.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <View style={styles.notesSection}>
          <Text style={styles.fieldLabel}>Additional Notes</Text>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="Any special requirements..."
            placeholderTextColor={theme.colors.textMuted}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Booking Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Service</Text>
            <Text style={styles.summaryValue}>{serviceInfo?.name}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Date</Text>
            <Text style={styles.summaryValue}>{selectedDate}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Time</Text>
            <Text style={styles.summaryValue}>{formatTime(selectedTime)}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total Cost</Text>
            <Text style={styles.summaryValue}>${serviceInfo?.price}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Advance Payment (10%)</Text>
            <Text style={[styles.summaryValue, { color: theme.colors.accent }]}>${advanceAmount}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Due at Visit</Text>
            <Text style={styles.summaryValue}>${(serviceInfo?.price || 0) - advanceAmount}</Text>
          </View>
        </View>

        <View style={styles.reminderNote}>
          <Ionicons name="notifications-outline" size={18} color={theme.colors.info} />
          <Text style={styles.reminderText}>
            You'll receive reminders on the morning of your appointment and 1 hour before.
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Book Appointment</Text>
        <View style={styles.progressContainer}>
          {[1, 2, 3].map((s) => (
            <View key={s} style={styles.progressStep}>
              <View style={[styles.progressDot, step >= s && styles.progressDotActive]}>
                {step > s ? (
                  <Ionicons name="checkmark" size={14} color={theme.colors.white} />
                ) : (
                  <Text style={[styles.progressNumber, step >= s && styles.progressNumberActive]}>{s}</Text>
                )}
              </View>
              {s < 3 && <View style={[styles.progressLine, step > s && styles.progressLineActive]} />}
            </View>
          ))}
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomBar}>
        {step > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={() => setStep(step - 1)}>
            <Ionicons name="arrow-back" size={20} color={theme.colors.textSecondary} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.nextButton,
            step === 1 && !selectedService && styles.buttonDisabled,
            step === 2 && (!selectedDate || !selectedTime) && styles.buttonDisabled,
          ]}
          onPress={() => {
            if (step < 3) setStep(step + 1);
            else handleBook();
          }}
          disabled={
            loading ||
            (step === 1 && !selectedService) ||
            (step === 2 && (!selectedDate || !selectedTime))
          }
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={theme.colors.white} />
          ) : (
            <>
              <Text style={styles.nextButtonText}>
                {step === 3 ? 'Confirm & Pay' : 'Continue'}
              </Text>
              <Ionicons name={step === 3 ? 'card' : 'arrow-forward'} size={20} color={theme.colors.white} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  topBar: {
    paddingTop: 60,
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  topTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressStep: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.surfaceLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressDotActive: {
    backgroundColor: theme.colors.primary,
  },
  progressNumber: {
    fontSize: theme.fontSize.xs,
    fontWeight: '700',
    color: theme.colors.textMuted,
  },
  progressNumberActive: {
    color: theme.colors.white,
  },
  progressLine: {
    width: 60,
    height: 2,
    backgroundColor: theme.colors.surfaceLight,
    marginHorizontal: 4,
  },
  progressLineActive: {
    backgroundColor: theme.colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
    paddingBottom: 120,
  },
  stepTitle: {
    fontSize: theme.fontSize.xl,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  stepSubtitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textMuted,
    marginBottom: theme.spacing.lg,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  serviceCard: {
    width: '48%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    position: 'relative',
  },
  serviceCardSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryGlow,
  },
  serviceIcon: {
    fontSize: 28,
    marginBottom: theme.spacing.sm,
  },
  serviceName: {
    fontSize: theme.fontSize.sm,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 2,
  },
  serviceNameSelected: {
    color: theme.colors.primary,
  },
  servicePrice: {
    fontSize: theme.fontSize.md,
    fontWeight: '800',
    color: theme.colors.accent,
  },
  serviceDuration: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
  },
  selectedCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  dateScroll: {
    marginBottom: theme.spacing.md,
  },
  dateCard: {
    width: 70,
    paddingVertical: theme.spacing.md,
    marginRight: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  dateCardSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primaryLight,
  },
  dateDay: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
    fontWeight: '500',
  },
  dateDaySelected: {
    color: 'rgba(255,255,255,0.7)',
  },
  dateDayNum: {
    fontSize: theme.fontSize.xl,
    fontWeight: '800',
    color: theme.colors.text,
    marginVertical: 2,
  },
  dateDayNumSelected: {
    color: theme.colors.white,
  },
  dateMonth: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textMuted,
    fontWeight: '500',
  },
  dateMonthSelected: {
    color: 'rgba(255,255,255,0.7)',
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  timeSlot: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  timeSlotSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primaryLight,
  },
  timeText: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  timeTextSelected: {
    color: theme.colors.white,
  },
  dentistSection: {
    marginBottom: theme.spacing.lg,
  },
  fieldLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: '600',
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  dentistCard: {
    alignItems: 'center',
    padding: theme.spacing.md,
    marginRight: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    width: 100,
  },
  dentistCardSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryGlow,
  },
  dentistAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primaryGlow,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  dentistName: {
    fontSize: theme.fontSize.xs,
    fontWeight: '600',
    color: theme.colors.text,
    textAlign: 'center',
  },
  notesSection: {
    marginBottom: theme.spacing.lg,
  },
  notesInput: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  summaryCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  summaryTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  summaryLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  summaryValue: {
    fontSize: theme.fontSize.sm,
    fontWeight: '700',
    color: theme.colors.text,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.sm,
  },
  reminderNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.infoLight,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  reminderText: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    color: theme.colors.info,
    lineHeight: 18,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: theme.spacing.lg,
    paddingBottom: 36,
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: theme.spacing.md,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.surfaceLight,
    borderRadius: theme.borderRadius.md,
  },
  backButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: theme.colors.textSecondary,
  },
  nextButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    ...theme.shadow.lg,
  },
  nextButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: '700',
    color: theme.colors.white,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
});
