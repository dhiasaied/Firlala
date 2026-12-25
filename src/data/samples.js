// The gifts under the tree on the home page. They are examples and are labelled as such.
export const SAMPLE_GIFTS = [
  { id: 's1', wrap: { box: 'cube', paper: 'cranberry', pattern: 'plain', ribbon: 'ivory' }, from: 'your sister', text: 'I hid your present behind the sofa. Do NOT look behind the sofa.' },
  { id: 's2', wrap: { box: 'tall', paper: 'cream', pattern: 'stripes', ribbon: 'red' }, from: 'the upstairs neighbour', text: 'Thank you for feeding my cat. She says thank you too, but in cat.' },
  { id: 's3', wrap: { box: 'flat', paper: 'ink', pattern: 'dots', ribbon: 'gold' }, from: 'your best friend', text: 'Snowball fight tomorrow? You bring the snow, I bring the hot chocolate.' },
  { id: 's4', wrap: { box: 'hatbox', paper: 'honey', pattern: 'sprigs', ribbon: 'green' }, from: 'Grandpa', text: 'Your grandmother chose the ribbon. I was allowed to hold it down with one finger.' },
  { id: 's5', wrap: { box: 'cube', paper: 'frost', pattern: 'sprigs', ribbon: 'navy' }, from: 'your team', text: 'Best goalkeeper of the year, even with one glove.' },
].map((g) => ({ ...g, opened: false }))
