// Order is editorial. The first visible host in each list gets the section.
// Stars within a host are sorted by visual magnitude. Entries are assigned in order.
export const home = 'https://tingxuan-huang.github.io/';
export const sections = [
  {key:'about', title:'About', hosts:'Cep UMi Ori Boo Leo Cru Car Cen Gru Peg Aur UMa'},
  {key:'research', title:'Research', hosts:'Dra Aur Per Her Vir Tau Hya Vel Tuc Pav Sco UMa'},
  {key:'writing', title:'Writing', hosts:'Aql Cyg Gem Cas CMa Crv Lup Phe Psc Col Sgr Lyr'},
  {key:'travel', title:'Travel', hosts:'Peg And UMa Tau Leo Sco Sgr Pup Hyi TrA Aqr Gem'}
];
export const places = [
  // id, name, region, latitude, longitude, timezone, UTC offset at the August signature date
  ['seattle','Seattle','Washington',47.6062,-122.3321,'America/Los_Angeles',-7],
  ['paul','St. Paul','Minnesota',44.954,-93.09,'America/Chicago',-5],
  ['boston','Boston','Massachusetts',42.3601,-71.0589,'America/New_York',-4],
  ['tokyo','Tokyo','Japan',35.69,139.69,'Asia/Tokyo',9],
  ['wuhan','Wuhan','China',30.58,114.27,'Asia/Shanghai',8],
  ['lhasa','Lhasa','Tibet',29.65,91.13,'Asia/Shanghai',8],
  ['sabah','Sabah','Malaysia',5.5,117,'Asia/Kuching',8]
].map(([id,name,region,lat,lon,zone,offset])=>({
  id,name,region,lat,lon,zone,offset, image:'assets/'+(id==='seattle'?'rainier':id)+'.webp',
  signature:Date.UTC(2026,7,12,23-offset,45)
}));

// Use the Hipparcos number as a key. You can add personal notes to any star here.
export const meanings = {
  105199:'Alderamin marks a shoulder of Cepheus. Find the house-shaped figure near the north pole of the sky and follow its wall down from the roof.',
  116727:'Errai is the point of the roof in Cepheus. As Earth’s axis slowly traces a circle, this star will take a turn as a guide to north.',
  106032:'Alfirk is also called Beta Cephei. A whole family of stars that pulse over the course of a few hours takes its name from this one.',
  110991:'Delta Cephei brightens and fades in a regular rhythm. Astronomers use the rhythms of stars like it to measure the distances to other galaxies.',
  11767:'Polaris sits so close to the north celestial pole that it seems to hold still while the sky turns around it.',
  87833:'Eltanin and Rastaban mark the dragon’s eyes. Looking for a tiny shift in Eltanin’s position, James Bradley discovered how Earth’s motion changes the apparent direction of starlight.',
  85670:'Rastaban and Eltanin are the two eyes of Draco. Follow the long chain of stars from their little quadrilateral to trace the dragon around the northern sky.',
  80331:'Athebyne lies along the curve of Draco, between the dragon’s head and the part of its tail that winds between the two Dippers.',
  68756:'Thuban was a north star thousands of years before Polaris. The slow wobble of Earth’s axis moves the celestial pole from one star to the next.',
  97649:'In the Chinese story of Qixi, Altair is the cowherd and Vega the weaver. Separated by the Milky Way, they meet once a year on a bridge of magpies.',
  97278:'Tarazed is the brighter of the two stars that flank Altair. The three look like neighbors from here, even though Tarazed is much farther away.',
  93747:'Okab marks a wing of Aquila, the eagle. Following that wing across the sky points you toward Vega, on the other side of the Milky Way.',
  107315:'Enif marks the muzzle of Pegasus, the winged horse. Its name comes from the Arabic word for nose, a quiet reminder that this map has been drawn in many languages.',
  113881:'Scheat marks one corner of the Great Square. One of the other three, Alpheratz, belongs to neighboring Andromeda.',
  113963:'Markab is a corner of the Great Square of Pegasus. In autumn this spacious patch of sky is a useful starting point for finding Andromeda.',
  1067:'Algenib completes the Great Square with Markab, Scheat and Alpheratz. The last of those is officially part of a different constellation.',
  91262:'Vega is the weaver in the story of Qixi. Across the Milky Way is Altair, the cowherd. Along with Deneb they form the Summer Triangle.',
  102098:'Deneb marks the swan’s tail. Its light crosses a great stretch of the Milky Way before reaching us at one corner of the Summer Triangle.',
  32349:'Sirius is the brightest star in our night sky. Its much fainter companion is a white dwarf, the dense remnant of a star.',
  27989:'The warm light at Orion’s shoulder comes from Betelgeuse, a red supergiant. Its color makes a striking pair with blue-white Rigel at the hunter’s foot.',
  24436:'Rigel marks a foot of Orion. Compare its blue-white light with the warmer shade of Betelgeuse on the opposite side of the hunter.',
  15863:'Mirfak shines among a loose cluster of stars in Perseus. Binoculars reveal the many faint members of this stellar family.',
  14576:'Algol dims when one star in the system passes in front of another. Their orbit turns a speck of light into a clock.',
  60718:'Acrux anchors the long arm of the Southern Cross. Extending that arm from Gacrux through Acrux helps travelers find the south celestial pole.'
};
export const starNotes = {}; // Optional personal meanings, e.g. {11767: '…'}

