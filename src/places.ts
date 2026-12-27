import type { Target } from './sky.ts'

export interface Place {
  id: Target
  name: string
  /** Who writes back. */
  from: string
  /** Pitch of its radio, in hertz. The further away, the lower. */
  pitch: number
  replies: string[]
  about: Partial<Record<Topic, string>>
}

export type Topic = keyof typeof topics

/** Things people are likely to say, checked in this order. */
export const topics = {
  who: /\b(who are you|who's this|who is this|your name)\b/i,
  how: /\b(how are|how r|how's it|how is it|what'?s up|sup|how do you do)\b/i,
  weather: /\b(weather|cold|hot|rain|raining|warm|temperature|snow)\b/i,
  love: /\b(love|miss you|marry|kiss|xoxo)\b|[❤♥]/i,
  food: /\b(food|hungry|eat|eating|pizza|tea|coffee|chiya|momo|lunch|dinner|breakfast|cheese)\b/i,
  bye: /\b(bye|goodbye|good night|goodnight|see you|cya)\b/i,
  hello: /\b(hi+|hey+|hello+|hola|namaste|yo|howdy|good morning|good evening)\b|नमस्ते|नमस्कार/i,
}

export const places: Place[] = [
  {
    id: 'moon',
    name: 'The Moon',
    from: 'The Moon',
    pitch: 660,
    replies: [
      'Got that in just over a second. We’re practically neighbours.',
      'Twelve people have visited. They left two golf balls and a lot of rubbish.',
      'I’ve shown you the same side for billions of years and nobody has asked about the other one.',
      'I’m moving away from you, 3.8 cm a year. It’s nothing you did.',
      'I moved the sea for you again today. Twice.',
      'You still have to wait for me, though. Did you notice?',
      'Some of the footprints up here are older than you. No wind, you see.',
    ],
    about: {
      hello: 'Hello, you. I can see your house from here. It might be cloud.',
      how: 'Dusty. Full on some days, not on others.',
      weather: 'No air, so no weather. 120 degrees at noon and minus 130 at night.',
      love: 'That’s sweet. I already go round you every month.',
      food: 'I’m not made of cheese. Please tell the others.',
      bye: 'See you tonight, unless it’s cloudy.',
      who: 'Big, round, grey. You’ll have seen me about.',
    },
  },
  {
    id: 'mars',
    name: 'Mars',
    from: 'A rover on Mars',
    pitch: 523,
    replies: [
      'Just got this. I hope it wasn’t urgent.',
      'I drove 40 metres today. Big day.',
      'If that was you telling me to stop, I’ve already gone over the edge.',
      'Found a rock. It looks a lot like the last rock. I’m still very excited.',
      'It’s only robots here so far. We like it.',
      'One of us hummed Happy Birthday to itself once. Nobody was near enough to hear.',
      'By the time you read this I’ll be somewhere else. About a metre away.',
    ],
    about: {
      hello: 'Hello, Earth. You’re that bright dot near the Sun, aren’t you?',
      how: 'Cold and dusty. There’s a hole in one of my wheels. You?',
      weather: 'Minus 60, light dust. No rain for about three billion years.',
      love: 'Logged as a scientific finding.',
      food: 'I run on plutonium. What are you having?',
      bye: 'Bye! You left several minutes ago, didn’t you.',
      who: 'Six wheels, one arm, a lot of cameras. No visitors.',
    },
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    from: 'Jupiter',
    pitch: 392,
    replies: [
      'Sorry, big storm on. It’s been going for at least 190 years.',
      'You could fit 1,300 Earths in here. I’m only saying.',
      'There’s nothing to stand on, if you were thinking of visiting.',
      'I have about a hundred moons. Please don’t ask me their names.',
      'A comet hit me in 1994. I’m fine. Thank you for asking.',
      'My days are ten hours long, so I’m always tired.',
    ],
    about: {
      hello: 'HELLO. Sorry, I only have the one volume.',
      how: 'Stormy. It’s sort of my whole thing.',
      weather: 'Wind 500 kilometres an hour, with clouds, on top of more clouds.',
      love: 'You and a hundred moons. Join the queue.',
      food: 'I’ve eaten several comets. No regrets.',
      bye: 'Leaving already? You weigh nothing, off you go.',
      who: 'The big one.',
    },
  },
  {
    id: 'saturn',
    name: 'Saturn',
    from: 'Saturn',
    pitch: 330,
    replies: [
      'Yes, they’re real. Yes, they’re mostly ice.',
      'I would float in a bath, if you had a big enough bath.',
      'There’s a storm on my north pole with six sides. I don’t know either.',
      'The rings won’t last, you know. You’ve got about 100 million years.',
      'A probe called Cassini stayed for 13 years. The quiet since has been very quiet.',
      'Were you looking at the rings while you wrote that? Everyone does.',
    ],
    about: {
      hello: 'Hello! Give me a moment, I’m still turning round.',
      how: 'Light. Very light. Less dense than water, in fact.',
      weather: 'Minus 140, and possibly raining diamonds further down.',
      love: 'I do get a lot of rings, but nobody ever asks.',
      food: 'Nothing for me. I’m mostly gas already.',
      bye: 'Goodbye. Mind the rings on your way out.',
      who: 'You drew me on your school books.',
    },
  },
  {
    id: 'neptune',
    name: 'Neptune',
    from: 'Neptune',
    pitch: 277,
    replies: [
      'Someone flew past in 1989. I’ve been telling that story ever since.',
      'You found me with maths before anyone had seen me. I still think about that.',
      'I’ve had one birthday since you discovered me.',
      'The wind here is faster than sound is where you live. Speak up.',
      'Noon here looks like your dusk. It’s rather nice.',
      'A message! I’ll put it on the fridge. Everything here is the fridge.',
    ],
    about: {
      hello: 'Oh! Hello! Is this for me? Are you sure?',
      how: 'Blue.',
      weather: 'Minus 200 and very, very windy.',
      love: 'Nobody has ever sent me that before. I’m keeping it.',
      food: 'Ice. There’s methane as well, for special occasions.',
      bye: 'So soon? It’s only been four hours.',
      who: 'The last one. Past Uranus, keep going.',
    },
  },
  {
    id: 'pluto',
    name: 'Pluto',
    from: 'Pluto',
    pitch: 233,
    replies: [
      'You sent this to a planet. That’s all I’ll say.',
      'I have five moons. Five. And I’m the one who isn’t a planet?',
      'There’s a heart on me the size of France. You’ve all seen the photo.',
      'New Horizons took nine years to get here and left the same day.',
      'One year here is 248 of yours. I haven’t finished one since you found me.',
      'I read your message twice. Then I looked up what a dwarf planet is again.',
    ],
    about: {
      hello: 'Oh, so now you want to talk.',
      how: 'Small, apparently.',
      weather: 'Minus 230. There’s frost, and it’s made of air.',
      love: 'I’ve got a heart and everything. Look me up.',
      food: 'Nitrogen ice. It’s fine.',
      bye: 'Everyone leaves. See 2006.',
      who: 'A PLANET.',
    },
  },
  {
    id: 'voyager',
    name: 'Voyager 1',
    from: 'Voyager 1',
    pitch: 196,
    replies: [
      'MESSAGE RECEIVED. I have 69 kilobytes of memory, so I’ve had to delete it.',
      'I left in 1977. Are we there yet?',
      'There’s a gold record on board with your songs on it. Nobody has asked to hear it.',
      'My radio is about as strong as the bulb in your fridge. Thank you for listening so hard.',
      'I looked back once, in 1990. You were a dot. A nice dot.',
      'About 40,000 years to the next star. I’ve brought nothing to read.',
    ],
    about: {
      hello: 'HELLO. IT IS GOOD TO HEAR FROM HOME.',
      how: 'Old. Cold. Still going.',
      weather: 'There’s no weather here. I can still hear the Sun a little, though.',
      love: 'I’ll carry that further than anyone has carried anything.',
      food: 'I’m running on four watts less each year. Eat something for me.',
      bye: 'I said that in 1977 and here we are, still talking.',
      who: 'One dish, one gold record, no brakes.',
    },
  },
  {
    id: 'proxima',
    name: 'Proxima b',
    from: 'Someone on Proxima b',
    pitch: 165,
    replies: [
      'Sorry for the wait. What was the question?',
      'We’ve only just got your television from four years ago. Please don’t spoil it.',
      'New number, who’s this?',
      'You’re the first to write. Everyone else just points things at us.',
      'We replied straight away. Honestly, we did.',
    ],
    about: {
      hello: 'Hello! You’ll have grown so much by now.',
      how: 'We were fine when we sent this.',
      weather: 'One side is always day, the other is always night. We live in the bit between.',
      love: 'Let’s take it slowly. We don’t have a choice.',
      food: 'Come over. Dinner’s in four years.',
      bye: 'Bye! Talk again in 2044 or so.',
      who: 'We were going to ask you that.',
    },
  },
]

export const placeOf = (id: Target) => places.find((place) => place.id === id)!
