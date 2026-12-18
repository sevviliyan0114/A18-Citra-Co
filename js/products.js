// A single source of product data used by Home, Shop and the shopping bag.
const products = [
  {
    id: "amber-bud-vase",
    name: "Amber Bud Vase",
    category: "vases",
    price: 48,
    rating: 4.9,
    badge: "Studio pick",
    art: "bud",
    description:
      "Hand-glazed stoneware, 14cm. Perfect for a single stem or dried grass.",
    size: "14cm",
    material: "Stoneware",
  },
  {
    id: "chalk-moon-vase",
    name: "Chalk Moon Vase",
    category: "vases",
    price: 64,
    rating: 4.8,
    badge: "Bestseller",
    art: "moon",
    description:
      "A round, chalky white vessel with a matte mineral glaze. Made for olive branches.",
    size: "22cm × 22cm",
    material: "Stoneware",
  },
  {
    id: "peach-column-vase",
    name: "Peach Column Vase",
    category: "vases",
    price: 42,
    rating: 4.6,
    badge: "",
    art: "column",
    description:
      "Tall and slender in soft peach clay. Lovely in pairs on a shelf.",
    size: "20cm",
    material: "Clay",
  },
  {
    id: "citrus-bowl",
    name: "Citrus Fruit Bowl",
    category: "tableware",
    price: 56,
    rating: 4.9,
    badge: "New",
    art: "bowl",
    description: "A generous white bowl for sharing seasonal fruit.",
    size: "26cm",
    material: "Stoneware",
  },
  {
    id: "morning-cup",
    name: "Morning Cup",
    category: "tableware",
    price: 28,
    rating: 4.7,
    badge: "",
    art: "cup",
    description: "A soft white cup and saucer for slow mornings.",
    size: "250ml",
    material: "Ceramic",
  },
  {
    id: "trinket-dish",
    name: "Trinket Dish",
    category: "tableware",
    price: 24,
    rating: 4.6,
    badge: "",
    art: "dish",
    description: "A shallow dish for small treasures or citrus slices.",
    size: "14cm",
    material: "Stoneware",
  },
  {
    id: "golden-hour-candle",
    name: "Golden Hour Candle",
    category: "candles",
    price: 24,
    rating: 4.8,
    badge: "Bestseller",
    art: "candle",
    description: "A gentle citrus scent for evenings at home.",
    size: "180g",
    material: "Soy wax",
  },
  {
    id: "orange-peel-tin",
    name: "Orange Peel Tin",
    category: "candles",
    price: 26,
    rating: 4.7,
    badge: "",
    art: "white-candle",
    description: "Soft, warm light with a subtle botanical fragrance.",
    size: "220g",
    material: "Soy wax",
  },
  {
    id: "olive-stem-bunch",
    name: "Olive Stem Bunch",
    category: "botanicals",
    price: 28,
    rating: 4.6,
    badge: "",
    art: "olive",
    description: "A simple bundle of preserved stems.",
    size: "35cm",
    material: "Dried botanicals",
  },
  {
    id: "dried-pampas-bundle",
    name: "Dried Pampas Bundle",
    category: "botanicals",
    price: 32,
    rating: 4.5,
    badge: "",
    art: "wheat",
    description: "Natural golden stems with soft texture.",
    size: "30cm",
    material: "Dried wheat",
  },
  {
    id: "dried-citrus-garland",
    name: "Dried Citrus Garland",
    category: "botanicals",
    price: 19,
    rating: 4.8,
    badge: "Seasonal",
    art: "slices",
    description: "Sun-dried slices for decorative arrangements.",
    size: "Pack of 6",
    material: "Dried citrus",
  },
  {
    id: "morning-set",
    name: "Morning Set",
    category: "sets",
    price: 96,
    rating: 4.9,
    badge: "Gift edit",
    art: "set",
    description: "A thoughtfully composed set for a warm, restful home.",
    size: "3 pieces",
    material: "Ceramic & botanicals",
  },
];

const money = (amount) => "$" + amount.toFixed(2).replace(/\.00$/, "");
const getProduct = (id) => products.find((product) => product.id === id);

// These CSS illustrations are used instead of reference-page screenshots.
function art(type, extraClass = "") {
  const stem = '<span class="stem"><i></i><i></i><i></i></span>';
  const branches =
    stem +
    '<span class="stem branch-left"><i></i><i></i><i></i></span><span class="stem branch-right"><i></i><i></i><i></i></span>';
  const wheat =
    '<span class="wheat-stem"></span><span class="wheat-stem second"></span>';
  const orange = '<span class="orange"></span>';
  const slice = '<span class="slice"></span>';
  const shapes = {
    bud: '<span class="vessel bud">' + stem + "</span>",
    moon: '<span class="vessel moon">' + branches + "</span>",
    column: '<span class="vessel column">' + wheat + "</span>",
    bowl:
      '<div class="fruit-bowl">' +
      orange.repeat(3) +
      '<span class="vessel bowl"></span></div>',
    cup: '<span class="vessel cup"></span><span class="saucer"></span>' + slice,
    dish: '<span class="vessel dish"></span>' + orange + slice,
    candle: '<span class="vessel candle"></span>',
    "white-candle": '<span class="vessel candle white-candle"></span>',
    olive: '<span class="loose-stems">' + stem + stem + "</span>",
    wheat: '<span class="loose-wheat">' + wheat + "</span>",
    slices: '<div class="slice-pile">' + slice.repeat(3) + "</div>",
    set:
      '<span class="vessel column small-column">' +
      stem +
      "</span>" +
      orange +
      slice,
    hero:
      '<span class="vessel moon">' +
      branches +
      '</span><span class="vessel column">' +
      wheat +
      '</span><span class="vessel candle"></span>' +
      orange.repeat(2) +
      slice,
    rituals:
      '<span class="vessel cup"></span><span class="vessel dish"></span><span class="vessel candle"></span>',
  };
  return (
    '<div class="art art-' +
    type +
    " " +
    extraClass +
    '" aria-hidden="true">' +
    (shapes[type] || "") +
    "</div>"
  );
}
