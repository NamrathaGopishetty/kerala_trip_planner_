import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLanguage } from '../context/LanguageContext';


export default function UserTripMedia({ place, user }) {
  const { t } = useLanguage();
  const [userReviews, setUserReviews] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newReview, setNewReview] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUserMedia();
  }, [place.id]);

  const loadUserMedia = async () => {
    try {
      // Create a unique key for this specific user and place combination
      const userMediaKey = `userMedia_${user.id}_${place.id}_${place.name.replace(/\s+/g, '_').toLowerCase()}`;
      const storedMedia = await AsyncStorage.getItem(userMediaKey);
      
      if (storedMedia) {
        const mediaData = JSON.parse(storedMedia);
        setUserReviews(mediaData.reviews || []);
      }
    } catch (error) {
      console.error('Error loading user media:', error);
    }
  };

  const saveUserMedia = async (reviews) => {
    try {
      // Use the same unique key for saving
      const userMediaKey = `userMedia_${user.id}_${place.id}_${place.name.replace(/\s+/g, '_').toLowerCase()}`;
      const mediaData = {
        reviews,
        lastUpdated: new Date().toISOString(),
        placeId: place.id,
        placeName: place.name,
        userId: user.id,
      };
      
      await AsyncStorage.setItem(userMediaKey, JSON.stringify(mediaData));
    } catch (error) {
      console.error('Error saving user media:', error);
    }
  };


  const addReview = async () => {
    if (!newReview.trim()) {
      Alert.alert(t('error'), 'Please enter a review');
      return;
    }

    setLoading(true);
    try {
      const review = {
        id: Date.now().toString(),
        text: newReview.trim(),
        rating: newRating,
        date: new Date().toISOString(),
        user: user.name,
        userId: user.id,
      };

      const updatedReviews = [...userReviews, review];
      setUserReviews(updatedReviews);
      saveUserMedia(updatedReviews);
      
      setNewReview('');
      setNewRating(5);
      setShowAddModal(false);
      
      Alert.alert(t('success'), 'Review added successfully!');
    } catch (error) {
      Alert.alert(t('error'), t('somethingWentWrong'));
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating, interactive = false, onPress = null) => {
    return Array.from({ length: 5 }, (_, index) => (
      <TouchableOpacity
        key={index}
        onPress={interactive ? () => onPress(index + 1) : null}
        disabled={!interactive}
      >
        <Text style={styles.star}>
          {index < rating ? '⭐' : '☆'}
        </Text>
      </TouchableOpacity>
    ));
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <View style={styles.container}>
      {/* User Reviews Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>⭐ Your Reviews</Text>
          <TouchableOpacity 
            style={styles.addButton} 
            onPress={() => setShowAddModal(true)}
          >
            <Text style={styles.addButtonText}>+ Add Review</Text>
          </TouchableOpacity>
        </View>
        
        {userReviews.length > 0 ? (
          <View>
            {userReviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Text style={styles.reviewUser}>{review.user}</Text>
                  <View style={styles.ratingContainer}>
                    {renderStars(review.rating)}
                  </View>
                </View>
                <Text style={styles.reviewText}>{review.text}</Text>
                <Text style={styles.reviewDate}>{formatDate(review.date)}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No reviews yet</Text>
            <Text style={styles.emptyStateSubtext}>Share your experience with others!</Text>
          </View>
        )}
      </View>

      {/* Add Review Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Your Review</Text>
            
            <View style={styles.ratingSection}>
              <Text style={styles.ratingLabel}>Rating:</Text>
              <View style={styles.ratingContainer}>
                {renderStars(newRating, true, setNewRating)}
              </View>
            </View>
            
            <TextInput
              style={styles.reviewInput}
              placeholder="Share your experience..."
              value={newReview}
              onChangeText={setNewReview}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>{t('cancel')}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                onPress={addReview}
                disabled={loading}
              >
                <Text style={styles.submitButtonText}>
                  {loading ? t('loading') : 'Submit Review'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  section: {
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  reviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewUser: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  ratingContainer: {
    flexDirection: 'row',
  },
  star: {
    fontSize: 16,
    marginRight: 2,
  },
  reviewText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 12,
    color: '#666',
  },
  emptyState: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 5,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 20,
  },
  ratingSection: {
    marginBottom: 15,
  },
  ratingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  reviewInput: {
    borderWidth: 1,
    borderColor: '#DDD',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    marginBottom: 20,
    minHeight: 100,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginRight: 10,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  submitButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
