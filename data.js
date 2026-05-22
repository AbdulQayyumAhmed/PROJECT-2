/**
 * data.js — Built-in datasets for the Classification Demo
 * DecodeLabS · Project 2
 */

/* ---- Seeded PRNG (Mulberry32) ---- */
function seededRNG(seed) {
  let s = seed;
  return function () {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ================================================================
   DATA GENERATORS — each returns { X, y }
   ================================================================ */

function generateDiabetesData(n) {
  const rng = seededRNG(77); const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const label = rng() > 0.6 ? 0 : 1;
    X.push([
      +(label===1 ? 45+rng()*20 : 28+rng()*20).toFixed(0),
      +(label===1 ? 30+rng()*10 : 20+rng()*8).toFixed(1),
      +(label===1 ? 140+rng()*60 : 80+rng()*40).toFixed(0),
      +(label===1 ? 80+rng()*20 : 65+rng()*15).toFixed(0),
      +(label===1 ? 120+rng()*80 : 60+rng()*60).toFixed(0)
    ]); y.push(label);
  } return { X, y };
}

function generateSpamData(n) {
  const rng = seededRNG(42); const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const label = rng() > 0.55 ? 0 : 1;
    X.push([
      +(label===1 ? 0.4+rng()*0.5 : 0.05+rng()*0.2).toFixed(2),
      label===1 ? 5+Math.round(rng()*10) : Math.round(rng()*2),
      +(label===1 ? 0.2+rng()*0.3 : 0.02+rng()*0.08).toFixed(2),
      label===1 ? 800+Math.round(rng()*400) : 200+Math.round(rng()*300),
      label===1 ? 5+Math.round(rng()*10) : Math.round(rng()*3),
      label===1 ? (rng()>0.3?1:0) : (rng()>0.8?1:0)
    ]); y.push(label);
  } return { X, y };
}

function generateWineData(n) {
  const rng = seededRNG(99); const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const label = Math.floor(rng()*3);
    X.push([
      +(label===2 ? 12+rng()*2 : label===1 ? 10+rng()*2 : 8.5+rng()*2).toFixed(1),
      +(6+rng()*5).toFixed(1), +(1.5+rng()*5).toFixed(1),
      +(3.0+rng()*0.6).toFixed(2), +(0.4+rng()*0.6).toFixed(2),
      +(0.990+rng()*0.015).toFixed(3)
    ]); y.push(label);
  } return { X, y };
}

function generateHeartData(n) {
  const rng = seededRNG(55); const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const label = rng() > 0.55 ? 0 : 1;
    X.push([
      +(label===1 ? 55+rng()*15 : 38+rng()*15).toFixed(0),  // age
      +(label===1 ? 140+rng()*30 : 115+rng()*20).toFixed(0), // systolic bp
      +(label===1 ? 230+rng()*50 : 180+rng()*40).toFixed(0), // cholesterol
      +(label===1 ? 130+rng()*30 : 150+rng()*25).toFixed(0), // max heart rate
      +(label===1 ? 1.5+rng()*3 : rng()*1.5).toFixed(1),    // ST depression
      label===1 ? Math.round(rng()*2) : Math.round(rng()*0.5) // vessels colored
    ]); y.push(label);
  } return { X, y };
}

function generateStudentData(n) {
  const rng = seededRNG(33); const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const label = Math.floor(rng()*3);  // 0=Fail, 1=Pass, 2=Excellent
    X.push([
      +(label===2 ? 7+rng()*3 : label===1 ? 5+rng()*3 : 2+rng()*4).toFixed(1), // study_hours
      +(label===2 ? 85+rng()*15 : label===1 ? 65+rng()*20 : 40+rng()*25).toFixed(0), // prev_grade
      +(label===2 ? 2+rng()*2 : label===1 ? 3+rng()*2 : 4+rng()*4).toFixed(1), // absences
      +(label===2 ? 8+rng()*2 : label===1 ? 6+rng()*2 : 3+rng()*4).toFixed(1), // participation
      label===2 ? (rng()>0.2?1:0) : label===1 ? (rng()>0.5?1:0) : (rng()>0.8?1:0) // extra_help
    ]); y.push(label);
  } return { X, y };
}

function generateWeatherData(n) {
  const rng = seededRNG(66); const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const label = rng() > 0.5 ? 0 : 1; // 0=No Rain, 1=Rain
    X.push([
      +(label===1 ? 12+rng()*10 : 22+rng()*12).toFixed(1),  // temperature
      +(label===1 ? 75+rng()*20 : 40+rng()*35).toFixed(0),  // humidity
      +(label===1 ? 1005+rng()*10 : 1015+rng()*10).toFixed(0), // pressure
      +(label===1 ? 20+rng()*25 : 5+rng()*15).toFixed(1),   // wind_speed
      +(label===1 ? 3+rng()*5 : 0.5+rng()*3).toFixed(1)     // cloud_cover
    ]); y.push(label);
  } return { X, y };
}

function generateCancerData(n) {
  const rng = seededRNG(88); const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const label = rng() > 0.45 ? 1 : 0; // 0=Benign, 1=Malignant
    X.push([
      +(label===1 ? 18+rng()*12 : 12+rng()*6).toFixed(2),   // radius_mean
      +(label===1 ? 0.14+rng()*0.08 : 0.08+rng()*0.04).toFixed(3), // texture
      +(label===1 ? 0.10+rng()*0.05 : 0.06+rng()*0.04).toFixed(3), // perimeter
      +(label===1 ? 900+rng()*300 : 500+rng()*200).toFixed(0), // area
      +(label===1 ? 0.12+rng()*0.06 : 0.07+rng()*0.04).toFixed(3), // smoothness
      +(label===1 ? 0.25+rng()*0.15 : 0.10+rng()*0.08).toFixed(3)  // compactness
    ]); y.push(label);
  } return { X, y };
}

function generatePenguinData(n) {
  const rng = seededRNG(21); const X = [], y = [];
  for (let i = 0; i < n; i++) {
    const label = Math.floor(rng()*3); // 0=Adelie, 1=Chinstrap, 2=Gentoo
    const billL = label===0 ? 38+rng()*5 : label===1 ? 46+rng()*4 : 44+rng()*5;
    const billD = label===0 ? 18+rng()*3 : label===1 ? 17+rng()*2 : 13+rng()*4;
    const flipL = label===2 ? 215+rng()*12 : label===1 ? 196+rng()*10 : 190+rng()*10;
    const bMass = label===2 ? 5100+rng()*700 : label===1 ? 3700+rng()*400 : 3700+rng()*500;
    X.push([+billL.toFixed(1), +billD.toFixed(1), +flipL.toFixed(0), +bMass.toFixed(0)]);
    y.push(label);
  } return { X, y };
}

/* ---- Pre-generate all data ---- */
const _diabetes = generateDiabetesData(200);
const _spam     = generateSpamData(180);
const _wine     = generateWineData(160);
const _heart    = generateHeartData(220);
const _student  = generateStudentData(200);
const _weather  = generateWeatherData(240);
const _cancer   = generateCancerData(200);
const _penguin  = generatePenguinData(180);

/* ================================================================
   DATASETS registry
   ================================================================ */
const DATASETS = {

  iris: {
    name: 'Iris Flowers', emoji: '🌸', category: 'Classic',
    featureNames: ['Sepal Length', 'Sepal Width', 'Petal Length', 'Petal Width'],
    classNames: ['Setosa', 'Versicolor', 'Virginica'], unit: 'cm',
    predDefaults: [5.1, 3.5, 1.4, 0.2],
    tags: ['Multiclass', 'Balanced', 'Botany'],
    X: [
      [5.1,3.5,1.4,0.2],[4.9,3.0,1.4,0.2],[4.7,3.2,1.3,0.2],[4.6,3.1,1.5,0.2],[5.0,3.6,1.4,0.2],
      [5.4,3.9,1.7,0.4],[4.6,3.4,1.4,0.3],[5.0,3.4,1.5,0.2],[4.4,2.9,1.4,0.2],[4.9,3.1,1.5,0.1],
      [5.4,3.7,1.5,0.2],[4.8,3.4,1.6,0.2],[4.8,3.0,1.4,0.1],[4.3,3.0,1.1,0.1],[5.8,4.0,1.2,0.2],
      [5.7,4.4,1.5,0.4],[5.4,3.9,1.3,0.4],[5.1,3.5,1.4,0.3],[5.7,3.8,1.7,0.3],[5.1,3.8,1.5,0.3],
      [5.4,3.4,1.7,0.2],[5.1,3.7,1.5,0.4],[4.6,3.6,1.0,0.2],[5.1,3.3,1.7,0.5],[4.8,3.4,1.9,0.2],
      [5.0,3.0,1.6,0.2],[5.0,3.4,1.6,0.4],[5.2,3.5,1.5,0.2],[5.2,3.4,1.4,0.2],[4.7,3.2,1.6,0.2],
      [4.8,3.1,1.6,0.2],[5.4,3.4,1.5,0.4],[5.2,4.1,1.5,0.1],[5.5,4.2,1.4,0.2],[4.9,3.1,1.5,0.2],
      [5.0,3.2,1.2,0.2],[5.5,3.5,1.3,0.2],[4.9,3.6,1.4,0.1],[4.4,3.0,1.3,0.2],[5.1,3.4,1.5,0.2],
      [5.0,3.5,1.3,0.3],[4.5,2.3,1.3,0.3],[4.4,3.2,1.3,0.2],[5.0,3.5,1.6,0.6],[5.1,3.8,1.9,0.4],
      [4.8,3.0,1.4,0.3],[5.1,3.8,1.6,0.2],[4.6,3.2,1.4,0.2],[5.3,3.7,1.5,0.2],[5.0,3.3,1.4,0.2],
      [7.0,3.2,4.7,1.4],[6.4,3.2,4.5,1.5],[6.9,3.1,4.9,1.5],[5.5,2.3,4.0,1.3],[6.5,2.8,4.6,1.5],
      [5.7,2.8,4.5,1.3],[6.3,3.3,4.7,1.6],[4.9,2.4,3.3,1.0],[6.6,2.9,4.6,1.3],[5.2,2.7,3.9,1.4],
      [5.0,2.0,3.5,1.0],[5.9,3.0,4.2,1.5],[6.0,2.2,4.0,1.0],[6.1,2.9,4.7,1.4],[5.6,2.9,3.6,1.3],
      [6.7,3.1,4.4,1.4],[5.6,3.0,4.5,1.5],[5.8,2.7,4.1,1.0],[6.2,2.2,4.5,1.5],[5.6,2.5,3.9,1.1],
      [5.9,3.2,4.8,1.8],[6.1,2.8,4.0,1.3],[6.3,2.5,4.9,1.5],[6.1,2.8,4.7,1.2],[6.4,2.9,4.3,1.3],
      [6.6,3.0,4.4,1.4],[6.8,2.8,4.8,1.4],[6.7,3.0,5.0,1.7],[6.0,2.9,4.5,1.5],[5.7,2.6,3.5,1.0],
      [5.5,2.4,3.8,1.1],[5.5,2.4,3.7,1.0],[5.8,2.7,3.9,1.2],[6.0,2.7,5.1,1.6],[5.4,3.0,4.5,1.5],
      [6.0,3.4,4.5,1.6],[6.7,3.1,4.7,1.5],[6.3,2.3,4.4,1.3],[5.6,3.0,4.1,1.3],[5.5,2.5,4.0,1.3],
      [5.5,2.6,4.4,1.2],[6.1,3.0,4.6,1.4],[5.8,2.6,4.0,1.2],[5.0,2.3,3.3,1.0],[5.6,2.7,4.2,1.3],
      [5.7,3.0,4.2,1.2],[5.7,2.9,4.2,1.3],[6.2,2.9,4.3,1.3],[5.1,2.5,3.0,1.1],[5.7,2.8,4.1,1.3],
      [6.3,3.3,6.0,2.5],[5.8,2.7,5.1,1.9],[7.1,3.0,5.9,2.1],[6.3,2.9,5.6,1.8],[6.5,3.0,5.8,2.2],
      [7.6,3.0,6.6,2.1],[4.9,2.5,4.5,1.7],[7.3,2.9,6.3,1.8],[6.7,2.5,5.8,1.8],[7.2,3.6,6.1,2.5],
      [6.5,3.2,5.1,2.0],[6.4,2.7,5.3,1.9],[6.8,3.0,5.5,2.1],[5.7,2.5,5.0,2.0],[5.8,2.8,5.1,2.4],
      [6.4,3.2,5.3,2.3],[6.5,3.0,5.5,1.8],[7.7,3.8,6.7,2.2],[7.7,2.6,6.9,2.3],[6.0,2.2,5.0,1.5],
      [6.9,3.2,5.7,2.3],[5.6,2.8,4.9,2.0],[7.7,2.8,6.7,2.0],[6.3,2.7,4.9,1.8],[6.7,3.3,5.7,2.1],
      [7.2,3.2,6.0,1.8],[6.2,2.8,4.8,1.8],[6.1,3.0,4.9,1.8],[6.4,2.8,5.6,2.1],[7.2,3.0,5.8,1.6],
      [7.4,2.8,6.1,1.9],[7.9,3.8,6.4,2.0],[6.4,2.8,5.6,2.2],[6.3,2.8,5.1,1.5],[6.1,2.6,5.6,1.4],
      [7.7,3.0,6.1,2.3],[6.3,3.4,5.6,2.4],[6.4,3.1,5.5,1.8],[6.0,3.0,4.8,1.8],[6.9,3.1,5.4,2.1],
      [6.7,3.1,5.6,2.4],[6.9,3.1,5.1,2.3],[5.8,2.7,5.1,1.9],[6.8,3.2,5.9,2.3],[6.7,3.3,5.7,2.5],
      [6.7,3.0,5.2,2.3],[6.3,2.5,5.0,1.9],[6.5,3.0,5.2,2.0],[6.2,3.4,5.4,2.3],[5.9,3.0,5.1,1.8]
    ],
    y: [
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,
      1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,
      1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,
      2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,
      2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2
    ]
  },

  diabetes: {
    name: 'Diabetes', emoji: '🩺', category: 'Medical',
    featureNames: ['Age', 'BMI', 'Glucose', 'Blood Pressure', 'Insulin'],
    classNames: ['No Diabetes', 'Diabetes'], unit: 'various',
    predDefaults: [30, 25.0, 90, 70, 80],
    tags: ['Binary', 'Medical', 'Health'],
    X: _diabetes.X, y: _diabetes.y
  },

  spam: {
    name: 'Email Spam', emoji: '📧', category: 'NLP',
    featureNames: ['Word Freq', 'Link Count', 'Caps Ratio', 'Email Length', 'HTML Tags', 'Has Reply-To'],
    classNames: ['Ham (Normal)', 'Spam'], unit: 'various',
    predDefaults: [0.2, 1, 0.05, 300, 2, 0],
    tags: ['Binary', 'NLP', 'Text'],
    X: _spam.X, y: _spam.y
  },

  wine: {
    name: 'Wine Quality', emoji: '🍷', category: 'Chemistry',
    featureNames: ['Alcohol %', 'Fixed Acidity', 'Residual Sugar', 'pH', 'Sulphates', 'Density'],
    classNames: ['Low Quality', 'Medium Quality', 'High Quality'], unit: 'various',
    predDefaults: [10.5, 7.4, 2.0, 3.3, 0.56, 0.99],
    tags: ['Multiclass', 'Chemistry'],
    X: _wine.X, y: _wine.y
  },

  heart: {
    name: 'Heart Disease', emoji: '❤️', category: 'Medical',
    featureNames: ['Age', 'Systolic BP', 'Cholesterol', 'Max Heart Rate', 'ST Depression', 'Vessels'],
    classNames: ['No Disease', 'Heart Disease'], unit: 'various',
    predDefaults: [50, 130, 220, 150, 1.0, 1],
    tags: ['Binary', 'Medical', 'Critical'],
    X: _heart.X, y: _heart.y
  },

  student: {
    name: 'Student Grades', emoji: '🎓', category: 'Education',
    featureNames: ['Study Hours', 'Previous Grade', 'Absences', 'Participation', 'Extra Help'],
    classNames: ['Fail', 'Pass', 'Excellent'], unit: 'various',
    predDefaults: [5.0, 70, 3, 7, 1],
    tags: ['Multiclass', 'Education'],
    X: _student.X, y: _student.y
  },

  weather: {
    name: 'Weather Rain', emoji: '🌤️', category: 'Environment',
    featureNames: ['Temperature', 'Humidity', 'Pressure', 'Wind Speed', 'Cloud Cover'],
    classNames: ['No Rain', 'Rain'], unit: 'various',
    predDefaults: [18, 65, 1010, 12, 4],
    tags: ['Binary', 'Environment'],
    X: _weather.X, y: _weather.y
  },

  cancer: {
    name: 'Breast Cancer', emoji: '🔬', category: 'Medical',
    featureNames: ['Radius Mean', 'Texture', 'Perimeter', 'Area', 'Smoothness', 'Compactness'],
    classNames: ['Benign', 'Malignant'], unit: 'various',
    predDefaults: [14, 0.10, 0.08, 650, 0.09, 0.15],
    tags: ['Binary', 'Medical', 'Critical'],
    X: _cancer.X, y: _cancer.y
  },

  penguin: {
    name: 'Penguins', emoji: '🐧', category: 'Biology',
    featureNames: ['Bill Length', 'Bill Depth', 'Flipper Length', 'Body Mass'],
    classNames: ['Adelie', 'Chinstrap', 'Gentoo'], unit: 'various',
    predDefaults: [42, 17, 200, 4200],
    tags: ['Multiclass', 'Biology', 'Balanced'],
    X: _penguin.X, y: _penguin.y
  }
};

/* ---- Data Utilities ---- */

function shuffle(X, y, seed) {
  seed = seed !== undefined ? seed : 42;
  const rng = seededRNG(seed);
  const idx = X.map(function(_, i) { return i; }).sort(function() { return rng() - 0.5; });
  return { X: idx.map(i => X[i]), y: idx.map(i => y[i]) };
}

function trainTestSplit(X, y, testRatio, seed) {
  testRatio = testRatio !== undefined ? testRatio : 0.2;
  seed      = seed      !== undefined ? seed      : 42;
  const s   = shuffle(X, y, seed);
  const at  = Math.floor(s.X.length * (1 - testRatio));
  return {
    X_train: s.X.slice(0, at), y_train: s.y.slice(0, at),
    X_test:  s.X.slice(at),    y_test:  s.y.slice(at)
  };
}

function normalize(X_train, X_test) {
  const n = X_train[0].length;
  const means = [], stds = [];
  for (let j = 0; j < n; j++) {
    const col  = X_train.map(r => r[j]);
    const mean = col.reduce((a,b) => a+b, 0) / col.length;
    const std  = Math.sqrt(col.reduce((a,b) => a+(b-mean)**2, 0) / col.length) || 1;
    means.push(mean); stds.push(std);
  }
  const scale = X => X.map(row => row.map((v,j) => (v-means[j])/stds[j]));
  return { X_train_s: scale(X_train), X_test_s: scale(X_test), means, stds, scale };
}
