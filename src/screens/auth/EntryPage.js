import { useState, useEffect, useRef } from 'react';

import {
    View,
    Text,
    StyleSheet,
    Animated,
    useWindowDimensions,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';

const ROWS = 5;
const COLUMNS = 6;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Generate random letters
const generateLetters = () => {
    return Array.from({ length: ROWS * COLUMNS }, () =>
        ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
    );
};

export default function EntryPage({ onFinish }) {
    const { width } = useWindowDimensions();

    const cellWidth = Math.min(width * 0.12, 48);
    const cellHeight = 58;

    const [letters, setLetters] = useState(generateLetters);
    const [searchIndex, setSearchIndex] = useState(-1);
    const [wordPosition, setWordPosition] = useState(-1);

    const opacity = useRef(new Animated.Value(1)).current;
    const highlight = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Random position for MORI
        const row = Math.floor(Math.random() * ROWS);
        const column = Math.floor(Math.random() * 3);

        const position = row * COLUMNS + column;

        let index = 0;

        // Shuffle the letters
        const shuffle = setInterval(() => {
            setLetters(generateLetters());
            setSearchIndex(index % (ROWS * COLUMNS));

            index++;
        }, 90);

        // Reveal MORI
        const reveal = setTimeout(() => {
            clearInterval(shuffle);

            const finalLetters = generateLetters();

            'MORI'.split('').forEach((letter, i) => {
                finalLetters[position + i] = letter;
            });

            setLetters(finalLetters);
            setSearchIndex(-1);
            setWordPosition(position);

            // Animate the paint stroke
            Animated.timing(highlight, {
                toValue: 1,
                duration: 650,
                useNativeDriver: false,
            }).start();

        }, 1800);

        // Hold MORI before fading out
        const finish = setTimeout(() => {
            Animated.timing(opacity, {
                toValue: 0,
                duration: 800,
                useNativeDriver: true,
            }).start(({ finished }) => {
                if (finished) {
                    onFinish();
                }
            });

        }, 5000);

        return () => {
            clearInterval(shuffle);
            clearTimeout(reveal);
            clearTimeout(finish);

            opacity.stopAnimation();
            highlight.stopAnimation();
        };

    }, [onFinish, opacity, highlight]);

    return (
        <Animated.View style={[styles.container, { opacity }]}>
            <StatusBar hidden />

            <View
                style={[
                    styles.grid,
                    { width: cellWidth * COLUMNS },
                ]}
            >

                {/* Smeared paint highlight */}
                {wordPosition >= 0 && (
                    <Animated.View
                        style={[
                            styles.highlight,
                            {
                                top:
                                    Math.floor(wordPosition / COLUMNS) *
                                    cellHeight + 10,

                                left:
                                    (wordPosition % COLUMNS) *
                                    cellWidth - 3,

                                width: highlight.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0, cellWidth * 4 + 6],
                                }),
                            },
                        ]}
                    >
                        <View style={styles.paintStroke1} />
                        <View style={styles.paintStroke2} />
                        <View style={styles.paintStroke3} />
                    </Animated.View>
                )}

                {/* Word search letters */}
                {letters.map((letter, index) => (
                    <View
                        key={index}
                        style={[
                            styles.cell,
                            {
                                width: cellWidth,
                                height: cellHeight,
                            },
                            searchIndex === index &&
                            styles.searchingCell,
                        ]}
                    >
                        <Text style={styles.letter}>
                            {letter}
                        </Text>
                    </View>
                ))}

            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#CE98B6',
        alignItems: 'center',
        justifyContent: 'center',
    },

    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        position: 'relative',
    },

    cell: {
        alignItems: 'center',
        justifyContent: 'center',
    },

    letter: {
        fontFamily: 'RubikDirt_400Regular',
        fontSize: 25,
        color: '#171217',

        textShadowColor: 'rgba(0,0,0,0.35)',

        textShadowOffset: {
            width: 1,
            height: 3,
        },

        textShadowRadius: 3,
    },

    searchingCell: {
        backgroundColor: 'rgba(255,220,235,0.25)',
        borderRadius: 6,
    },

    highlight: {
        position: 'absolute',
        height: 38,
        overflow: 'hidden',
    },
    paintStroke1: {
        position: 'absolute',
        width: '100%',
        height: 24,
        top: 7,
        backgroundColor: '#F3C9DD',
        borderRadius: 5,
        transform: [{ rotate: '-2deg' }],
    },

    paintStroke2: {
        position: 'absolute',
        width: '95%',
        height: 20,
        top: 3,
        left: 3,
        backgroundColor: '#F5D0E2',
        borderRadius: 8,
        transform: [{ rotate: '2deg' }],
    },

    paintStroke3: {
        position: 'absolute',
        width: '97%',
        height: 15,
        top: 17,
        left: 2,
        backgroundColor: '#F3C9DD',
        borderRadius: 4,
        transform: [{ rotate: '-1deg' }],
    },
});