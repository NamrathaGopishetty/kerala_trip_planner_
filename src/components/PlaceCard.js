import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

export default function PlaceCard({ place, navigation, user }) {
  const getCategoryIcon = (category) => {
    const categoryIcons = {
      'adventure': '🏔️',
      'spiritual': '🕉️',
      'peaceful': '🌿',
      'historic': '🏛️',
      'foodie': '🍽️'
    };
    return categoryIcons[category.toLowerCase()] || '📍';
  };

  const getScoreColor = (score) => {
    if (score >= 0.8) return '#4CAF50';
    if (score >= 0.6) return '#FF9800';
    return '#F44336';
  };

  const getScoreText = (score) => {
    if (score >= 0.8) return 'Highly Recommended';
    if (score >= 0.6) return 'Recommended';
    return 'Good Option';
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'high':
        return styles.priorityHigh;
      case 'medium':
        return styles.priorityMedium;
      case 'low':
        return styles.priorityLow;
      default:
        return styles.detailValue;
    }
  };

  const handlePress = () => {
    if (navigation) {
      navigation.navigate('PlaceDetails', { place, user });
    }
  };

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.7} onPress={handlePress}>
      <View style={styles.cardHeader}>
        <View style={styles.titleContainer}>
          <Text style={styles.categoryIcon}>{getCategoryIcon(place.category)}</Text>
          <View style={styles.titleTextContainer}>
            <Text style={styles.name} numberOfLines={2}>{place.name}</Text>
            <Text style={styles.city}>{place.city}</Text>
          </View>
        </View>
        {place.score && (
          <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(place.score) }]}>
            <Text style={styles.scoreText}>{getScoreText(place.score)}</Text>
          </View>
        )}
      </View>
      
      <View style={styles.cardContent}>
        <View style={styles.detailsRow}>
          <Text style={styles.detailLabel}>Category:</Text>
          <Text style={styles.detailValue}>{place.category}</Text>
        </View>
        
        {place.suggestedDay && (
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Suggested Day:</Text>
            <Text style={[styles.detailValue, styles.suggestedDay]}>Day {place.suggestedDay}</Text>
          </View>
        )}
        
        {place.priority && (
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Priority:</Text>
            <Text style={[styles.detailValue, getPriorityStyle(place.priority)]}>
              {place.priority.charAt(0).toUpperCase() + place.priority.slice(1)}
            </Text>
          </View>
        )}
        
        {place.importance && (
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Importance:</Text>
            <Text style={styles.detailValue}>{place.importance.toFixed(1)}/10</Text>
          </View>
        )}
        
        {place.popularity && (
          <View style={styles.detailsRow}>
            <Text style={styles.detailLabel}>Popularity:</Text>
            <Text style={styles.detailValue}>{place.popularity.toFixed(1)}/10</Text>
          </View>
        )}
      </View>

      <View style={styles.cardFooter}>
        <Text style={styles.coordinates}>
          📍 {place.lat?.toFixed(4)}, {place.lon?.toFixed(4)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    marginBottom: 15,
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  titleContainer: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'flex-start',
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: 10,
    marginTop: 2,
  },
  titleTextContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2E7D32',
    marginBottom: 2,
    lineHeight: 20,
  },
  city: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  scoreBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
  },
  scoreText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardContent: {
    marginBottom: 10,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 12,
    color: '#2E7D32',
    fontWeight: '600',
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 8,
  },
  coordinates: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
  },
  suggestedDay: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  priorityHigh: {
    color: '#F44336',
    fontWeight: 'bold',
  },
  priorityMedium: {
    color: '#FF9800',
    fontWeight: 'bold',
  },
  priorityLow: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
});
