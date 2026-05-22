/**
 * algorithms.js — Pure-JS Classification Algorithms
 * DecodeLabS · Project 2
 *
 * Implements: KNN, Decision Tree, Naïve Bayes, Logistic Regression
 * All run fully in-browser — no external dependencies.
 */

'use strict';

/* ============================================================
   1. K-Nearest Neighbors (KNN)
   ============================================================ */
class KNNClassifier {
  constructor(k = 5) { this.k = k; }

  fit(X, y) {
    this.X_train = X;
    this.y_train = y;
    this.classes = [...new Set(y)].sort((a,b) => a-b);
    return this;
  }

  _euclidean(a, b) {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += (a[i]-b[i])**2;
    return Math.sqrt(s);
  }

  _predictOne(x) {
    const dists = this.X_train.map((xi, i) => ({
      d: this._euclidean(x, xi), label: this.y_train[i]
    }));
    dists.sort((a,b) => a.d - b.d);
    const neighbors = dists.slice(0, this.k);
    const votes = {};
    this.classes.forEach(c => votes[c] = 0);
    neighbors.forEach(n => votes[n.label]++);
    return +Object.entries(votes).sort((a,b) => b[1]-a[1])[0][0];
  }

  predict(X) { return X.map(x => this._predictOne(x)); }

  predictProba(X) {
    return X.map(x => {
      const dists = this.X_train.map((xi, i) => ({
        d: this._euclidean(x, xi), label: this.y_train[i]
      }));
      dists.sort((a,b) => a.d - b.d);
      const neighbors = dists.slice(0, this.k);
      const votes = {};
      this.classes.forEach(c => votes[c] = 0);
      neighbors.forEach(n => votes[n.label]++);
      const total = neighbors.length;
      return this.classes.map(c => votes[c] / total);
    });
  }
}

/* ============================================================
   2. Decision Tree (CART — Gini Impurity)
   ============================================================ */
class DecisionTreeClassifier {
  constructor(maxDepth = 5) { this.maxDepth = maxDepth; }

  _gini(y) {
    if (y.length === 0) return 0;
    const counts = {};
    y.forEach(v => counts[v] = (counts[v] || 0) + 1);
    const n = y.length;
    return 1 - Object.values(counts).reduce((s, c) => s + (c/n)**2, 0);
  }

  _majorityClass(y) {
    const counts = {};
    y.forEach(v => counts[v] = (counts[v] || 0) + 1);
    return +Object.entries(counts).sort((a,b) => b[1]-a[1])[0][0];
  }

  _bestSplit(X, y) {
    let bestGini = Infinity, bestFeat = -1, bestThresh = 0;
    const n = X[0].length;
    for (let f = 0; f < n; f++) {
      const vals = [...new Set(X.map(r => r[f]))].sort((a,b)=>a-b);
      for (let vi = 0; vi < vals.length - 1; vi++) {
        const thresh = (vals[vi] + vals[vi+1]) / 2;
        const left  = y.filter((_,i) => X[i][f] <= thresh);
        const right = y.filter((_,i) => X[i][f] >  thresh);
        if (left.length === 0 || right.length === 0) continue;
        const g = (left.length * this._gini(left) + right.length * this._gini(right)) / y.length;
        if (g < bestGini) { bestGini = g; bestFeat = f; bestThresh = thresh; }
      }
    }
    return { feature: bestFeat, threshold: bestThresh, gini: bestGini };
  }

  _buildTree(X, y, depth = 0) {
    if (depth >= this.maxDepth || y.length <= 2 || this._gini(y) < 1e-7) {
      return { isLeaf: true, label: this._majorityClass(y) };
    }
    const { feature, threshold, gini } = this._bestSplit(X, y);
    if (feature === -1) return { isLeaf: true, label: this._majorityClass(y) };

    const leftIdx  = X.map((r,i) => r[feature] <= threshold ? i : -1).filter(i=>i>=0);
    const rightIdx = X.map((r,i) => r[feature] >  threshold ? i : -1).filter(i=>i>=0);

    return {
      isLeaf: false, feature, threshold, gini,
      left:  this._buildTree(leftIdx.map(i=>X[i]),  leftIdx.map(i=>y[i]),  depth+1),
      right: this._buildTree(rightIdx.map(i=>X[i]), rightIdx.map(i=>y[i]), depth+1),
      label: this._majorityClass(y)
    };
  }

  fit(X, y) {
    this.classes = [...new Set(y)].sort((a,b)=>a-b);
    this.tree = this._buildTree(X, y);
    return this;
  }

  _walkTree(node, x) {
    if (node.isLeaf) return node.label;
    return x[node.feature] <= node.threshold
      ? this._walkTree(node.left, x)
      : this._walkTree(node.right, x);
  }

  predict(X) { return X.map(x => this._walkTree(this.tree, x)); }

  predictProba(X) {
    return X.map(x => {
      const label = this._walkTree(this.tree, x);
      return this.classes.map(c => c === label ? 0.85 : 0.15 / (this.classes.length - 1));
    });
  }
}

/* ============================================================
   3. Gaussian Naïve Bayes
   ============================================================ */
class NaiveBayesClassifier {
  constructor(smoothing = 1.0) { this.smoothing = smoothing; }

  fit(X, y) {
    this.classes = [...new Set(y)].sort((a,b)=>a-b);
    const n = X[0].length;
    this.priors = {};
    this.means  = {};
    this.vars   = {};

    this.classes.forEach(c => {
      const rows = X.filter((_,i) => y[i] === c);
      this.priors[c] = rows.length / y.length;
      this.means[c]  = [];
      this.vars[c]   = [];
      for (let f = 0; f < n; f++) {
        const col  = rows.map(r => r[f]);
        const mean = col.reduce((a,b)=>a+b,0) / col.length;
        const va   = col.reduce((a,b) => a+(b-mean)**2, 0) / col.length + this.smoothing * 1e-9;
        this.means[c].push(mean);
        this.vars[c].push(va);
      }
    });
    return this;
  }

  _logGaussian(x, mean, variance) {
    return -0.5 * Math.log(2 * Math.PI * variance) - ((x - mean)**2) / (2 * variance);
  }

  _logProbs(x) {
    return this.classes.map(c => {
      let log = Math.log(this.priors[c]);
      for (let f = 0; f < x.length; f++) {
        log += this._logGaussian(x[f], this.means[c][f], this.vars[c][f]);
      }
      return log;
    });
  }

  predict(X) {
    return X.map(x => {
      const logs = this._logProbs(x);
      return this.classes[logs.indexOf(Math.max(...logs))];
    });
  }

  predictProba(X) {
    return X.map(x => {
      const logs = this._logProbs(x);
      const maxLog = Math.max(...logs);
      const exps = logs.map(l => Math.exp(l - maxLog));
      const sum  = exps.reduce((a,b) => a+b, 0);
      return exps.map(e => e / sum);
    });
  }
}

/* ============================================================
   4. Logistic Regression (Gradient Descent, One-vs-Rest)
   ============================================================ */
class LogisticRegressionClassifier {
  constructor(maxIter = 100, lr = 0.1) {
    this.maxIter = maxIter;
    this.lr = lr;
  }

  _sigmoid(z) { return 1 / (1 + Math.exp(-Math.max(-500, Math.min(500, z)))); }

  _trainBinary(X, y_bin) {
    const m = X.length, n = X[0].length;
    let w = new Array(n).fill(0), b = 0;
    for (let iter = 0; iter < this.maxIter; iter++) {
      let dw = new Array(n).fill(0), db = 0;
      for (let i = 0; i < m; i++) {
        const z    = X[i].reduce((s,xi,j) => s + xi*w[j], 0) + b;
        const pred = this._sigmoid(z);
        const err  = pred - y_bin[i];
        for (let j = 0; j < n; j++) dw[j] += err * X[i][j];
        db += err;
      }
      for (let j = 0; j < n; j++) w[j] -= this.lr * dw[j] / m;
      b -= this.lr * db / m;
    }
    return { w, b };
  }

  fit(X, y) {
    this.classes = [...new Set(y)].sort((a,b)=>a-b);
    this.classifiers = this.classes.map(c => {
      const y_bin = y.map(yi => yi === c ? 1 : 0);
      return this._trainBinary(X, y_bin);
    });
    return this;
  }

  _scores(x) {
    return this.classifiers.map(({ w, b }) => {
      const z = x.reduce((s, xi, j) => s + xi*w[j], 0) + b;
      return this._sigmoid(z);
    });
  }

  predict(X) {
    return X.map(x => {
      const scores = this._scores(x);
      return this.classes[scores.indexOf(Math.max(...scores))];
    });
  }

  predictProba(X) {
    return X.map(x => {
      const scores = this._scores(x);
      const sum = scores.reduce((a,b) => a+b, 0) || 1;
      return scores.map(s => s / sum);
    });
  }
}

/* ============================================================
   Evaluation Metrics
   ============================================================ */
function confusionMatrix(y_true, y_pred, classes) {
  const n = classes.length;
  const mat = Array.from({length:n}, () => new Array(n).fill(0));
  y_true.forEach((t,i) => {
    const ti = classes.indexOf(t);
    const pi = classes.indexOf(y_pred[i]);
    if (ti >= 0 && pi >= 0) mat[ti][pi]++;
  });
  return mat;
}

function classificationReport(y_true, y_pred, classes) {
  const mat = confusionMatrix(y_true, y_pred, classes);
  const n = classes.length;
  const results = classes.map((c,i) => {
    const tp = mat[i][i];
    const fp = mat.reduce((s,row,ri) => ri !== i ? s + row[i] : s, 0);
    const fn = mat[i].reduce((s,v,j) => j !== i ? s + v : s, 0);
    const prec   = tp / (tp + fp) || 0;
    const recall = tp / (tp + fn) || 0;
    const f1     = prec + recall > 0 ? 2 * prec * recall / (prec + recall) : 0;
    const sup    = mat[i].reduce((a,b) => a+b, 0);
    return { class: c, precision: prec, recall, f1, support: sup };
  });
  const acc = y_true.filter((t,i) => t === y_pred[i]).length / y_true.length;
  return { per_class: results, accuracy: acc };
}

function macroAverage(report) {
  const r = report.per_class;
  const n = r.length;
  return {
    precision: r.reduce((s,x) => s + x.precision, 0) / n,
    recall:    r.reduce((s,x) => s + x.recall,    0) / n,
    f1:        r.reduce((s,x) => s + x.f1,        0) / n
  };
}

/* ============================================================
   PCA-like 2D projection (for scatter plot)
   Simple: use first 2 principal-ish components via covariance
   ============================================================ */
function project2D(X) {
  const m = X.length, n = X[0].length;
  const means = X[0].map((_,j) => X.reduce((s,r) => s+r[j],0)/m);
  const centered = X.map(r => r.map((v,j) => v - means[j]));
  // Use features 0 and last for diversity (simple heuristic)
  const f1 = 0, f2 = Math.min(n-1, 2);
  return centered.map(r => [r[f1], r[f2]]);
}
