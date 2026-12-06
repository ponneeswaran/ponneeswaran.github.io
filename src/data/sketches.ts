// The sketch gallery. Add a piece by dropping its photo in src/assets/sketches/
// and adding a line here; the order here is the hanging order on the wall.
// `featured` hangs one piece large at the top as the page's focal point.
import type { ImageMetadata } from 'astro';

import portrait from '../assets/sketches/portrait-in-pencil.jpg';
import thenAndNow from '../assets/sketches/then-and-now.jpg';
import behindTheGlass from '../assets/sketches/behind-the-glass.jpg';
import fullMoon from '../assets/sketches/full-moon.jpg';
import clash from '../assets/sketches/clash.jpg';
import fallenAngel from '../assets/sketches/fallen-angel.jpg';
import fireFist from '../assets/sketches/fire-fist.jpg';
import quietGaze from '../assets/sketches/quiet-gaze.jpg';
import loneSwordsman from '../assets/sketches/lone-swordsman.jpg';
import free from '../assets/sketches/free.jpg';
import saiyanPrince from '../assets/sketches/saiyan-prince.jpg';
import nameGraffiti from '../assets/sketches/name-graffiti.jpg';
import fairy from '../assets/sketches/fairy.jpg';
import music from '../assets/sketches/music.jpg';
import cherryFuji from '../assets/sketches/cherry-blossoms-fuji.jpg';

export interface Sketch {
  slug: string;
  title: string;
  medium: string;
  image: ImageMetadata;
  alt: string;
  featured?: boolean;
  /** An ambigram: turn it upside down every couple of seconds to show it off. */
  spin?: boolean;
}

export const sketches: Sketch[] = [
  { slug: 'portrait-in-pencil', title: '“When the opponent expands, I contract… I do not hit. It hits all by itself.” – Bruce Lee, Enter the Dragon', medium: 'Graphite and charcoal', image: portrait, featured: true,
    alt: 'Pencil portrait of a bare-chested martial artist in a fighting stance, shaded in graphite with charcoal shadows.' },
  { slug: 'then-and-now', title: '“Westward Journey of the Monkey King”: Son Goku', medium: 'Ink on paper', image: thenAndNow,
    alt: 'Inked negative-space silhouette: a spiky-haired hero, and inside his outline his younger self holding a staff.' },
  { slug: 'behind-the-glass', title: 'Walking Dead', medium: 'Charcoal and ink', image: behindTheGlass,
    alt: 'A blurred charcoal figure behind frosted glass, two dark handprints pressed against it with ink running down.' },
  { slug: 'full-moon', title: '“Self-sacrifice… A nameless shinobi who protects peace within its shadow. That is a true shinobi.” – Uchiha Itachi', medium: 'Ink and coloured pencil', image: fullMoon,
    alt: 'A cloaked figure sitting on top of a chimney in front of a huge full moon, with clouds and power lines below.' },
  { slug: 'clash', title: 'Prideful Saiyan Prince Vegeta', medium: 'Ink on paper', image: clash,
    alt: 'Bold black ink of a fighter with a clenched fist, with dramatic speed lines bursting outward.' },
  { slug: 'fallen-angel', title: 'Fallen Angel', medium: 'Pencil and coloured pencil', image: fallenAngel,
    alt: 'Pencil sketch of a woman with one great dark wing, standing on rocky ground with red petals scattering.' },
  { slug: 'fire-fist', title: '“Fire Fist” Portgas D. Ace', medium: 'Coloured pencil', image: fireFist,
    alt: 'Coloured pencil drawing of a man seen from behind, arms outstretched with flames on his shoulders, against a pastel sky.' },
  { slug: 'quiet-gaze', title: 'Quiet Gaze', medium: 'Pencil', image: quietGaze,
    alt: 'Soft pencil portrait of a girl with long dark hair falling across one blue eye.' },
  { slug: 'lone-swordsman', title: 'In search of revenge – Uchiha Sasuke', medium: 'Ink on paper', image: loneSwordsman,
    alt: 'Black ink silhouette of a ninja with a sword at his back, standing to one side of an empty page.' },
  { slug: 'free', title: 'Ambigram “Sree”', medium: 'Ink calligraphy', image: free, spin: true,
    alt: 'The name "Sree" in gothic ink calligraphy, written as an ambigram that reads the same upside down.' },
  { slug: 'saiyan-prince', title: '“Unleash your hidden potential” Son Gohan', medium: 'Ink on paper', image: saiyanPrince,
    alt: 'Black ink close-up of a scowling warrior with tall, swept-back spiky hair.' },
  { slug: 'music', title: 'Music: A language without words', medium: 'Charcoal', image: music,
    alt: 'Charcoal drawing of a girl seen from behind, with a bass clef for an ear and a line of sheet music flowing out across a dark, smoky background.' },
  { slug: 'fairy', title: '“My little fairy”', medium: 'Ink line art', image: fairy,
    alt: 'Flowing ink line art of a winged fairy with long swirling hair, her body drawn in ornamental tribal-style curves.' },
  { slug: 'cherry-blossoms-fuji', title: 'Cherry blossoms and Mt. Fuji', medium: 'Acrylic · my first acrylic painting', image: cherryFuji,
    alt: 'Acrylic painting of snow-capped Mount Fuji under a deep blue sky, with a lake in front and pink cherry blossom branches framing the right side.' },
  { slug: 'name-graffiti', title: 'My name, in graffiti', medium: 'Ink and pencil', image: nameGraffiti,
    alt: 'The name Ponneeswaran in graffiti lettering, with a small cartoon character peeking up from the corner saying "Bello!".' },
];
