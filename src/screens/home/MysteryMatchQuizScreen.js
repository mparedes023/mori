import {useState} from 'react';

import {Text,StyleSheet,View,Image, Pressable, ScrollView, ActivityIndicator} from 'react-native';
import { theme } from '../../constants/theme';
import { searchBooks } from '../../services/booksApi'; 




export default function MysteryMatchQuizScreen(){
// group numbers by letter: 
// a = fiction
// b=thriller/mystery
// c=romance
// d=scifi
// e=horror
// f=non fiction
const [currentQuestion,setCurrentQuestion]=useState (0);
const [selectedAnswers, setSelectedAnswers]=useState({});

const [resultGenre,setResultGenre]=useState(null);
const [recommendedBook,setRecommendedBook]=useState(null);

const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [shownBookIds, setShownBookIds] = useState([]);

function selectAnswer(optionId) {
    setSelectedAnswers({
        ...selectedAnswers,
        [currentQuestion]: optionId
    });
}


const genreSearches = {
    a: { name: 'Fiction', query: 'subject:fiction' },
    b: { name: 'Thriller / Mystery', query: 'subject:thrillers' },
    c: { name: 'Romance', query: 'subject:romance' },
    d: { name: 'Sci-fi / Fantasy', query: 'subject:science fiction' },
    e: { name: 'Horror', query: 'subject:horror' },
    f: { name: 'Non-fiction', query: 'subject:nonfiction' }
};


// move to the next question
function handleNext() {

    // make sure the user selected an answer
    if (selectedAnswers[currentQuestion] === undefined) {
        return;
    }

    if (currentQuestion < quizQuestions.length - 1) {
        setCurrentQuestion(previous => previous + 1);
    } else {
        calculateResult();
    }
}

function handlePrevious() {

    if (currentQuestion > 0) {
        setCurrentQuestion(previous => previous - 1);
    }
}

function calculateResult() {

    const scores = {
        a: 0,
        b: 0,
        c: 0,
        d: 0,
        e: 0,
        f: 0
    };

    Object.values(selectedAnswers).forEach(answer => {
        scores[answer]++;
    });

    const highestScore = Math.max(...Object.values(scores));

    const winningGenres = Object.keys(scores).filter(genre => {
        return scores[genre] === highestScore;
    });

    // randomly choose a genre if there is a tie
    const randomIndex = Math.floor(
        Math.random() * winningGenres.length
    );

    const winningGenre = winningGenres[randomIndex];

    setResultGenre(winningGenre);

    const genre = genreSearches[winningGenre];
    getBookRecommendation(genre);
}

// get a book recommendation from Google Books
async function getBookRecommendation(genre) {

    setLoading(true);
    setError(null);
    setRecommendedBook(null);

    try {

        // search Google Books using the selected genre
        const books = await searchBooks(genre.query);

        // filter out books with missing information
        const filteredBooks = books.filter(book =>
            book.title &&
            book.authors?.length > 0 &&
            book.thumbnail &&
            book.description &&
            book.description !== 'No description available.'
        );

        // check if any suitable books were found
        if (filteredBooks.length === 0) {
            setError('No suitable books found. Please try again.');
            return;
        }

        // avoid recommending a book already shown
        const newBooks = filteredBooks.filter(book =>
            !shownBookIds.includes(book.id)
        );

        // use new books if available, otherwise reuse the results
        const availableBooks = newBooks.length > 0
            ? newBooks
            : filteredBooks;

        // randomly select a book
        const randomIndex = Math.floor(
            Math.random() * availableBooks.length
        );

        const selectedBook = availableBooks[randomIndex];

        // save the recommended book
        setRecommendedBook(selectedBook);

        // remember this book so it isn't immediately recommended again
        setShownBookIds(previousIds => [
            ...previousIds,
            selectedBook.id
        ]);

    } catch (error) {

        console.error('Could not find a book:', error);

        setError(
            'Something went wrong finding your book. Please try again.'
        );

    } finally {

        setLoading(false);

    }
}

// find another book in the same genre
function handleAnotherBook() {

    const genre = genreSearches[resultGenre];

    if (genre) {
        getBookRecommendation(genre);
    }
}

// restart the quiz
function restartQuiz() {

    setCurrentQuestion(0);
    setSelectedAnswers({});
    setResultGenre(null);
    setRecommendedBook(null);
    setShownBookIds([]);
    setError(null);
    setLoading(false);

}

const quizQuestions = [
  {
    id: 'q1',
    number: '01',
    prompt: 'PICK YOUR IDEAL READING SETTING:',
    options: [
      { id: 'a', label: 'A rainy afternoon in a quiet café' },
      { id: 'b', label: 'A thunderstorm in the background with loud rain and thunder in the background.' },
      { id: 'c', label: 'A sunlit park bench on a Sunday' },
      { id: 'd', label: 'On a train to your next travel destination' },
      { id: 'e', label: 'Late at night under a single desk lamp' },
    ],
  },
  {
    id: 'q2',
    number: '02',
    prompt: 'SELECT A GENRE:',
    options: [
      { id: 'a', label: 'FICTION' },
      { id: 'b', label: 'THRILLER / MYSTERY' },
      { id: 'c', label: 'ROMANCE' },
      { id: 'd', label: 'SCI-FI / FANTASY' },
      { id: 'e', label: 'HORROR' },
      { id: 'f', label: 'NON-FICTION' },

    ],
  },
  {
    id: 'q3',
    number: '03',
    prompt: 'WHAT DO YOU FIND MOST ENJOYABLE IN A BOOK?',
    options: [
      { id: 'a', label: 'Stories told in unusual or unexpected ways.' },
      { id: 'b', label: 'A gripping plot packed with clever twists.' },
      { id: 'c', label: 'An intimate portrait of love, friendship, or family.' },
      { id: 'd', label: 'A coming-of-age journey about finding your identity.' },
      { id: 'e', label: 'An eerie, unsettling story that pulls you right in.' },
      { id: 'f', label: 'Bite-sized chapters or stories you can savor slowly.' },
    ],
  },
  {
    id: 'q4',
    number: '04',
    prompt: 'GIVEN THE CHANCE, HOW WOULD YOU SPEND YOUR NEXT TRIP?',
    options: [
      { id: 'a', label: 'Wandering a historic city with no map.' },
      { id: 'b', label: 'Taking a scenic cross-country road trip.' },
      { id: 'c', label: 'Slow mornings by a misty, rugged coastline with a loved one.' },
      { id: 'd', label: 'Big nights out in a city that never sleeps.' },
      { id: 'e', label: 'Unplugging completely on a quiet island.' },
      { id: 'f', label: 'Hopping trains across Europe with a backpack.' },
    ],
  },
  {
    id: 'q5',
    number: '05',
    prompt: 'WHO IS FIRST ON THE INVITE LIST TO YOUR DREAM DINNER PARTY?',
    options: [
      { id: 'a', label: 'Meryl Streep' },
      { id: 'b', label: 'Agatha Christie' },
      { id: 'c', label: 'Sally Rooney' },
      { id: 'd', label: 'Christopher Nolan' },
      { id: 'e', label: 'Stephen King' },
      { id: 'f', label: 'Anthony Bourdain' },
    ],
  },
  {
    id: 'q6',
    number: '06',
    prompt: 'WHAT IS YOUR MAIN READING GOAL RIGHT NOW?',
    options: [
      { id: 'a', label: 'To read way more than I did last year.' },
      { id: 'b', label: 'To find a page-turner that breaks a reading slump.' },
      { id: 'c', label: 'To step outside my usual comfort genre.' },
      { id: 'd', label: 'To read something that makes me feel deeply.' },
      { id: 'e', label: 'To slow down and savor a beautifully written book.' },
      { id: 'f', label: 'To get lost in a completely different world.' },
    ],
  },
  {
    id: 'q7',
    number: '07',
    prompt: 'WHICH TYPE OF WRITING APPEALS TO YOU MOST?',
    options: [
      { id: 'a', label: 'Fresh, bold, and distinctly literary.' },
      { id: 'b', label: 'Fast-paced, cliff-hanging storytelling.' },
      { id: 'c', label: 'Sharp, funny, and brutally honest prose.' },
      { id: 'd', label: 'Lyrical, poetic sentences that linger.' },
      { id: 'e', label: 'Cinematic storytelling you can picture like a film.' },
      { id: 'f', label: 'Thought-provoking writing that challenges how you think.' },
    ],
  },
];




    return(
      <ScrollView>
      <View style={styles.header}></View>
        <View style={styles.quizContainer}>         
            <Text style={styles.quizTitle}>BLIND DATE WITH A BOOK</Text>
            <Text style={styles.subheader}>Looking for a new read? No covers, no synopses. Take this quiz and find a book based on what you're in the mood for.</Text>
            <View style={styles.dashedLineContainer}>
                    <View style={styles.dashedLine} />
            </View>
            <View style ={styles.stampContainer} pointerEvents="none">
                <Image source={require('../../../assets/stamps/moriMysteryStamp.png')} style={styles.mysteryStamp}></Image>
            </View>
        </View>

        {/* loading screen */}
        {loading ? (

            <View style={styles.resultContainer}>

                <ActivityIndicator size="large" color="#263D50" />

                <Text style={styles.questionPrompt}>
                    FINDING YOUR MYSTERY MATCH...
                </Text>

            </View>

        ) : resultGenre !== null ? (

            /* book recommendation part */
            <View style={styles.resultContainer}>

                <Text style={styles.questionNumber}>
                    YOUR MYSTERY MATCH
                </Text>

                <Text style={styles.genre}>
                    GENRE: {genreSearches[resultGenre].name.toUpperCase()}
                </Text>

                {error ? (

                    <View style={styles.bookContainer}>

                        <Text style={styles.errorText}>
                            {error}
                        </Text>

                        <Pressable
                            style={styles.nextMatchButton}
                            onPress={handleAnotherBook}
                        >
                            <Text style={styles.buttonText}>
                                TRY AGAIN
                            </Text>
                        </Pressable>

                    </View>

                ) : recommendedBook && (

                    <View style={styles.bookContainer}>

                        <Text style={styles.bookTitle}>
                            {recommendedBook.title.toUpperCase()}
                        </Text>

                        <Text style={styles.bookAuthor}>
                            By {recommendedBook.authors.join(', ')}
                        </Text>

                        <Image
                            source={{ uri: recommendedBook.thumbnail }}
                            style={styles.bookImage}
                        />

                        <Text style={styles.bookDescription}>
                            {recommendedBook.description}
                        </Text>

                        <Pressable
                            style={styles.nextMatchButton}
                            onPress={handleAnotherBook}
                        >
                            <Text style={styles.buttonText}>
                                ANOTHER MYSTERY MATCH
                            </Text>
                        </Pressable>

                    </View>

                )}

                <Pressable
                    style={styles.restartButton}
                    onPress={restartQuiz}
                >
                    <Text style={styles.restartButtonText}>
                        START OVER
                    </Text>
                </Pressable>

            </View>

        ) : (

            /* quiz questions */
            <View style={styles.questionContainer}>

                <View style={styles.progressContainer}>

                    <Text style={styles.questionNumber}>
                        QUESTION {quizQuestions[currentQuestion].number} / 07
                    </Text>

                    <Text style={styles.progressText}>
                        {Object.keys(selectedAnswers).length} OF 7 ANSWERED
                    </Text>

                </View>

                {/* progress bar */}
                <View style={styles.progressBar}>
                    <View
                        style={[
                            styles.progressFill,
                            {
                                width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%`
                            }
                        ]}
                    />
                </View>

                <Text style={styles.questionPrompt}>
                    {quizQuestions[currentQuestion].prompt}
                </Text>

                {/* display the answer options */}
                {quizQuestions[currentQuestion].options.map(option => {

                    const isSelected =
                        selectedAnswers[currentQuestion] === option.id;

                    return (

                        <Pressable
                            key={option.id}
                            style={[
                                styles.optionButton,
                                isSelected && styles.selectedOption
                            ]}
                            onPress={() => selectAnswer(option.id)}
                        >

                            <Text
                                style={[
                                    styles.optionLetter,
                                    isSelected && styles.selectedOptionText
                                ]}
                            >
                                {option.id.toUpperCase()}
                            </Text>

                            <Text
                                style={[
                                    styles.optionText,
                                    isSelected && styles.selectedOptionText
                                ]}
                            >
                                {option.label}
                            </Text>

                        </Pressable>

                    );

                })}

                {/* navigation buttons */}
                <View style={styles.navigationContainer}>

                    {currentQuestion > 0 && (

                        <Pressable
                            style={styles.previousButton}
                            onPress={handlePrevious}
                        >
                            <Text style={styles.previousButtonText}>
                                BACK
                            </Text>
                        </Pressable>

                    )}

                    <Pressable
                        style={[
                            styles.nextButton,
                            selectedAnswers[currentQuestion] === undefined &&
                            styles.disabledButton
                        ]}
                        disabled={
                            selectedAnswers[currentQuestion] === undefined
                        }
                        onPress={handleNext}
                    >

                        <Text style={styles.buttonText}>
                            {currentQuestion === quizQuestions.length - 1
                                ? 'FIND MY MATCH'
                                : 'NEXT QUESTION'}
                        </Text>

                    </Pressable>

                </View>

            </View>

        )}

    </ScrollView>

    )
};

const styles = StyleSheet.create({

header:{
height:10,
backgroundColor:'#c2f19eb4',

},
questionContainer: {
    width: '100%',
    alignSelf: 'center',
    backgroundColor:'#c2f19eb4',
    paddingHorizontal:40,

},

progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
},

progressText: {
    fontFamily: theme.fonts.regular,
    fontSize: 11,
},

progressBar: {
    width: '100%',
    height: 5,
    backgroundColor: 'rgba(0,0,0,0.15)',
    marginBottom: 25,
    borderRadius: 5,
    overflow: 'hidden',
},

progressFill: {
    height: '100%',
    backgroundColor: '#3d5e5f',
},

questionNumber: {
    fontFamily: theme.fonts.bold,
    fontSize: 14,
    letterSpacing: 1.5,
    marginBottom: 15,
    color:'white',
    backgroundColor:'#1faaaf',
    padding:5,
},

questionPrompt: {
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    lineHeight: 29,
    marginBottom: 25,
    textAlign:'left',
    justifyContent:'flex-start',
},
genre: {
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    lineHeight: 29,
    marginBottom: 25,
    textAlign:'left',
    justifyContent:'flex-start',
},

optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#355026',
    backgroundColor: 'rgba(196, 210, 191, 0.31)',
    minHeight: 60,
},

selectedOption: {
    backgroundColor: '#275026',
    borderColor: '#1b2914',
},

optionLetter: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
    marginRight: 15,
    color: '#1c3118',
},

optionText: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    color: '#000000',
    flex: 1,
    lineHeight: 21,
},

selectedOptionText: {
    color: 'rgb(255, 255, 255)',
},

navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
    gap: 10,
},

nextButton: {
    backgroundColor: '#325026',
    padding: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 100,
    borderRadius: 8,
    flex: 1,
},
nextMatchButton: {
    backgroundColor: '#325026',
    padding: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 10,
    borderRadius: 8,
    flex: 1,
},

disabledButton: {
    opacity: 0.35,
},

buttonText: {
    fontFamily: theme.fonts.bold,
    color: '#ffffff',
    letterSpacing: 1,
    fontSize: 12,
    textAlign: 'center',
},

previousButton: {
    padding: 17,
    borderWidth: 1,
    borderColor: '#265026',
    marginTop: 20,
    marginBottom: 100,
    borderRadius: 8,
},

previousButtonText: {
    fontFamily: theme.fonts.bold,
    color: '#265026',
    letterSpacing: 1,
    fontSize: 12,
},

resultContainer: {
    width: '90%',
    alignSelf: 'center',
    alignItems: 'center',
    marginTop: 25,
    
},

bookContainer: {
    width: '100%',
    alignItems: 'center',

},

bookTitle: {
    fontFamily: theme.fonts.bold,
    fontSize: 26,
    textAlign: 'center',
    marginTop: 1,
},

bookAuthor: {
    fontFamily: theme.fonts.regular,
    fontSize: 16,
    marginVertical: 10,
    textAlign: 'center',
},

bookImage: {
    width: '200',
    height:'300',
    resizeMode: 'contain',
    maxWidth: 200,
    
},

bookDescription: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    padding:25,
    textAlign:'center'
},

errorText: {
    fontFamily: theme.fonts.regular,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
},

restartButton: {
    padding: 15,
    marginTop: 10,
    marginBottom:150,
},

restartButtonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 12,
    color: '#2a5026',
    letterSpacing: 1,
},

    dashedLineContainer: {
        height: 2,
        alignSelf: 'center',
        overflow: 'hidden',
        marginVertical: 25,
        marginLeft:10,
        width: '80%',
    },
    dashedLine: {
        borderWidth: 1,
        width: '60%',
        borderColor: '#000',
        borderStyle: 'dashed',
        height: 2, 
    },
    subheader:{
    fontFamily:theme.fonts.regular,
    width:'80%',
    paddingHorizontal:'10%',
    marginTop:5,

  },
    quizContainer:{
        // paddingHorizontal:'10%',
        fontFamily:theme.fonts.bold,

    paddingTop: '15%',
    paddingBottom: 40,
    backgroundColor: '#85CED1',

    },
    quizTitle:{
        fontFamily:theme.fonts.bold,
        fontSize:45,
        width:'80%',
        lineHeight:47,
        marginBottom:10,
        zIndex:0,
        paddingHorizontal:'10%',
    },
    stampContainer:{
        position:'absolute',
        width: '100%', 
        alignItems:'flex-end',
        resizeMode:'contain',
        top:'20%',
        opacity:0.2,
        zIndex:0,
        
    },

  mysteryStamp: {
      width: '70%',
      aspectRatio: 300 / 235,
      resizeMode: 'contain',
  },
})