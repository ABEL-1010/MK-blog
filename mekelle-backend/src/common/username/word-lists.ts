/**
 * The "constant names" vocabulary used to assign Reddit-style handles on
 * sign-up (e.g. `Brave_Cedar_4821`). Two lists are combined with a random
 * numeric suffix, which keeps the keyspace large enough that collisions are
 * rare while the words stay friendly and readable.
 *
 * Keep entries:
 *   - single words, TitleCase, ASCII letters only (no spaces/underscores) —
 *     the underscore is the separator in the generated name,
 *   - clean and neutral (these are shown publicly as display names).
 *
 * Keyspace = ADJECTIVES × NOUNS × 9000 suffixes. Adding words here widens it.
 */
export const ADJECTIVES = [
  'Amber', 'Ancient', 'Bold', 'Brave', 'Bright', 'Calm', 'Clever', 'Cosmic',
  'Crimson', 'Curious', 'Daring', 'Dusty', 'Eager', 'Electric', 'Emerald',
  'Fearless', 'Fluent', 'Gentle', 'Golden', 'Grand', 'Happy', 'Hibue',
  'Humble', 'Ivory', 'Jolly', 'Keen', 'Kind', 'Lively', 'Lucky', 'Tsehay',
  'Mellow', 'Mighty', 'Nimble', 'Nobel', 'Olive', 'Patient', 'Playful',
  'Proud', 'Quiet', 'Radiant', 'Rapid', 'Rustic', 'Sage', 'Scarlet', 'Serene',
  'Sharp', 'Silent', 'Silver', 'Sincere', 'Simon', 'Solar', 'Spry', 'Steady',
  'Stellar', 'Sunny', 'Swift', 'tedy', 'Tikue', 'Tesfay', 'Vivid', 'WaWarirm',
  'Wise', 'Witty', 'Tsegabu', 'Yared', 'Yohannes', 'Zerihun', 'Zeray',
] as const;

export const NOUNS = [
  'Abel', 'Abreham', 'Abubeker', 'Angesom', 'Bruk', 'Birhanu', 'Berhe', 'Brook',
  'Gere', 'Cheetah', 'Comet', 'Coral', 'Yohannes', 'Daniel', 'Damora', 'Ember',
  'Frezgi', 'Fetehaneges', 'Filmon', 'Fox', 'Girmay', 'Guesh', 'Haben', 'Haileab',
  'Hermon', 'Hruy', 'Hailay', 'Haile', 'Kibromel', 'Kinfe', 'Kiros',
  'Letsh', 'Lotus', 'Lynx', 'Maple', 'Marble', 'Meadow', 'Meteor', 'Nectar',
  'Nova', 'Oak', 'Ocelot', 'Onyx', 'Orchid', 'Osprey', 'Otter', 'Panda',
  'Panther', 'Pebble', 'Pine', 'Quartz', 'Quill', 'Raven', 'Ridge', 'River',
  'Robel', 'Sable', 'Sparrow', 'Spruce', 'Summit', 'Thistle', 'Tiger',
  'Tomas', 'Seyoum', 'Zeray', 'Wolf',
] as const;
