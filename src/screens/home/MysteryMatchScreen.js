import { ScrollView, View, Text, Image, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../../constants/theme';
import { useNavigation } from '@react-navigation/native';

export default function MysteryMatchScreen({}) {
  const navigation = useNavigation();
  return (
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >

        <Text style={styles.mysteryTitle}>BLIND DATE WITH A BOOK</Text>
              <View style={styles.mysteryScreenTitleContainer}>
        <Text style={styles.subheader}>Looking for a new read? No covers, no synopses.Take this quiz and find a book based on what you're in the mood for.</Text>
      </View>

      <View styles={styles.dashedContainer}>
            <View style={styles.dashedLine}></View>
      </View>
      <View style={styles.stampButtonContainer}>
        <Image source={require('../../../assets/stamps/moriMysteryStamp.png')} style={styles.mysteryStamp}></Image>
        <TouchableOpacity style={styles.takeQuizButton} onPress={() => navigation.navigate('MysteryMatchQuizScreen')}><Text style={styles.takeQuizText}>TAKE QUIZ</Text></TouchableOpacity>
      </View>

      {/* barcode section */}
      <View style={styles.dashedContainer}>
            <View style={styles.dashedLine} />
      </View>
      <View style={styles.barcodeContainer}>
        <Image source={require('../../../assets/stamps/barcodeStamp.png')} style={styles.barcodeStamp}></Image>
        <Text style={styles.ticketText}>TICKET NO. 1141 // MORI ARCHIVE</Text>
      </View>
      
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  mysteryScreenTitleContainer:{
    width:'80%',
  },
  barcodeContainer:{
    justifyContent:'center',
    alignItems:'center',
    marginTop:20,
  },
  barcodeStamp:{
    width:260,
    height:74,
  },
  ticketText:{
    fontFamily:theme.fonts.regular,

  },
  stampButtonContainer:{
    paddingVertical:20,
    display:'flex',
    flexDirection:'row',
    justifyContent:'space-between',
  },

  takeQuizButton:{
    borderColor:'black',
    borderWidth:1,
    width:100,
    padding:8,
    height:40,
    backgroundColor:'#121212',
    marginTop:150,
    marginRight:15,
  },
  takeQuizText:{
    textAlign:'center',
    color:'#FFFCCD',

  },
  container:{
    backgroundColor:'#FFFCCD',
    paddingTop:50,
    paddingHorizontal:'7%',

    height:'100%',
  },
  mysteryTitle:{
    fontFamily:theme.fonts.bold,
    fontSize:40,
    lineHeight:47,
    marginBottom:10,
    paddingRight:130,
    

  },
  subheader:{
    fontFamily:theme.fonts.regular,

  },
dashedLineContainer: {
  height: 1, 
  width: '100%',
  overflow: 'hidden',
  marginVertical: 12,
},
  dashedLine: {
    borderWidth: 1,
    borderStyle: 'dashed',
    width: '100%',
    marginVertical: 12,
    height:2,
  },
  mysteryStamp:{
    width:240,
    height:190,
  },

});