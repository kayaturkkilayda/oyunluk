/* tools/cengel-build.js tarafından üretildi; elle düzenlemeyin. at[k] = [satır, sütun, yön] (a: yatay, d: dikey) */
(function (root) {
  root.CengelLayouts = {
  "egitim": { sig: "CAT CAR RAT TEA", at: [[4,0,"a"],[2,0,"a"],[2,2,"d"],[0,1,"d"]] },
  "yb-kis": { sig: "SNOWMAN GLOVES SCARF ICE SLED WINTER BOOTS COAT COCOA", at: [[5,0,"a"],[0,8,"d"],[8,3,"a"],[4,6,"a"],[5,8,"a"],[3,6,"d"],[3,2,"d"],[0,11,"d"],[2,7,"a"]] },
  "yb-parti": { sig: "PARTY GIFT CANDLE MIDNIGHT FIREWORKS CALENDAR WISH DANCE CLOCK CELEBRATE", at: [[12,2,"a"],[9,5,"d"],[0,0,"d"],[9,0,"a"],[7,1,"a"],[0,3,"d"],[5,9,"d"],[5,3,"a"],[0,0,"a"],[2,7,"d"]] },
  "yb-sus": { sig: "STAR BELL PINE RIBBON ORNAMENT LIGHTS ANGEL REINDEER COOKIE GLITTER", at: [[4,0,"a"],[8,1,"d"],[1,0,"a"],[4,3,"d"],[4,6,"d"],[0,1,"d"],[7,6,"a"],[9,0,"a"],[4,5,"a"],[2,9,"d"]] },
  "k-hayvan": { sig: "CAT DOG SHEEP FISH BIRD DUCK HORSE RABBIT", at: [[8,0,"a"],[6,5,"d"],[0,4,"d"],[0,0,"d"],[6,2,"a"],[6,0,"d"],[3,0,"a"],[3,2,"d"]] },
  "k-renk": { sig: "RED BLUE GREEN BLACK WHITE PINK BROWN ORANGE", at: [[2,8,"d"],[1,2,"d"],[4,0,"a"],[0,4,"a"],[3,4,"a"],[2,6,"d"],[0,4,"d"],[0,0,"d"]] },
  "k-yemek": { sig: "APPLE BREAD EGG MILK CAKE RICE SOUP CHEESE", at: [[6,3,"a"],[1,2,"d"],[2,8,"d"],[4,6,"d"],[2,5,"a"],[0,5,"d"],[3,4,"d"],[3,0,"a"]] },
  "k-ev": { sig: "DOOR BED TABLE CHAIR LAMP SOFA WINDOW KEY CARPET", at: [[0,7,"d"],[0,5,"a"],[2,5,"d"],[3,3,"a"],[5,5,"a"],[4,0,"a"],[0,1,"d"],[7,2,"a"],[3,3,"d"]] },
  "k-vucut": { sig: "HAND HEAD EYE NOSE EAR ARM LEG MOUTH FOOT", at: [[1,6,"d"],[4,3,"a"],[4,4,"d"],[2,1,"d"],[6,4,"a"],[0,1,"a"],[5,0,"a"],[0,3,"d"],[3,0,"a"]] },
  "k-sayi": { sig: "ONE TWO THREE FOUR FIVE SIX SEVEN TEN", at: [[3,6,"d"],[0,1,"d"],[0,3,"d"],[2,0,"a"],[2,0,"d"],[4,2,"d"],[4,2,"a"],[0,3,"a"]] },
  "o-okul": { sig: "SCHOOL PENCIL BOOK TEACHER LESSON ERASER CLASS HOMEWORK RULER NOTEBOOK", at: [[0,5,"d"],[5,0,"a"],[3,0,"a"],[1,2,"a"],[7,7,"d"],[8,0,"a"],[5,3,"d"],[2,1,"d"],[8,5,"d"],[11,2,"a"]] },
  "o-hava": { sig: "RAIN SNOW CLOUD WIND STORM SUNNY COLD HOT RAINBOW FOG", at: [[0,6,"d"],[3,5,"a"],[9,4,"a"],[6,8,"d"],[3,2,"d"],[3,5,"d"],[9,4,"d"],[4,0,"a"],[6,2,"a"],[8,6,"d"]] },
  "o-meslek": { sig: "DOCTOR NURSE PILOT FARMER COOK DRIVER DENTIST SINGER BAKER POLICE", at: [[3,8,"d"],[5,2,"a"],[0,6,"a"],[8,6,"a"],[4,6,"a"],[7,0,"a"],[3,2,"d"],[3,11,"d"],[1,4,"d"],[0,6,"d"]] },
  "o-sehir": { sig: "TRAIN PLANE SHIP BRIDGE STREET BUS TICKET AIRPORT BICYCLE STATION", at: [[1,9,"d"],[3,0,"a"],[5,3,"d"],[10,2,"a"],[0,4,"d"],[0,2,"a"],[1,4,"a"],[0,0,"d"],[4,7,"d"],[5,3,"a"]] },
  "o-duygu": { sig: "HAPPY SAD ANGRY TIRED HUNGRY AFRAID BORED PROUD CALM SURPRISED", at: [[5,1,"a"],[6,7,"a"],[5,2,"d"],[7,5,"d"],[0,5,"d"],[3,8,"d"],[11,1,"a"],[1,2,"a"],[3,7,"a"],[8,0,"a"]] },
  "o-doga": { sig: "RIVER MOUNTAIN FOREST LAKE FLOWER TREE SEA ISLAND DESERT STONE", at: [[10,2,"a"],[12,1,"a"],[3,1,"d"],[0,5,"d"],[3,1,"a"],[5,0,"a"],[1,3,"a"],[7,0,"a"],[7,5,"d"],[1,3,"d"]] },
  "z-fiil": { sig: "REMEMBER FORGET BELIEVE CHOOSE BORROW EXPLAIN IMPROVE WHISPER ARRIVE DISAPPEAR AGREE", at: [[0,4,"d"],[0,2,"a"],[3,3,"a"],[12,4,"a"],[5,0,"d"],[6,4,"a"],[6,9,"d"],[10,0,"a"],[7,2,"d"],[2,6,"d"],[0,9,"d"]] },
  "z-sifat": { sig: "BRAVE HONEST CAREFUL NARROW ANCIENT EMPTY HEAVY POLITE CURIOUS DANGEROUS QUIET FAMOUS", at: [[7,5,"d"],[4,0,"a"],[11,2,"a"],[2,7,"d"],[2,2,"a"],[6,11,"d"],[4,0,"d"],[6,6,"a"],[3,9,"d"],[0,3,"d"],[0,5,"d"],[9,4,"a"]] },
  "z-uzay": { sig: "PLANET ROCKET GRAVITY OXYGEN MAGNET ENERGY MOON STAR GALAXY EXPERIMENT TELESCOPE ASTRONAUT", at: [[7,3,"d"],[6,6,"d"],[6,5,"a"],[4,1,"a"],[0,0,"a"],[0,4,"d"],[1,6,"d"],[11,5,"a"],[1,11,"d"],[1,9,"d"],[8,1,"a"],[0,1,"d"]] },
  "z-saglik": { sig: "MEDICINE HOSPITAL FEVER COUGH HEART STOMACH BONE BLOOD HEALTHY SNEEZE KNEE THROAT", at: [[1,5,"d"],[6,1,"a"],[2,2,"a"],[8,7,"a"],[3,7,"a"],[2,11,"d"],[8,0,"a"],[5,8,"d"],[11,2,"a"],[6,3,"d"],[0,8,"d"],[5,1,"d"]] },
  "z-seyahat": { sig: "PASSPORT LUGGAGE JOURNEY ABROAD MAP HOTEL LANGUAGE SOUVENIR BORDER TOURIST DELAY GUIDE", at: [[6,4,"a"],[1,5,"a"],[5,9,"d"],[0,1,"d"],[0,9,"d"],[7,2,"d"],[1,5,"d"],[3,0,"a"],[8,1,"a"],[6,11,"d"],[0,11,"d"],[10,5,"a"]] },
  };
})(typeof window !== 'undefined' ? window : globalThis);
