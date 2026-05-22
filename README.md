# DecodeLabS - Project 2: Data Classification Using AI

An interactive, browser-based Data Classification tool built entirely in HTML, CSS, and JavaScript. This project allows users to load built-in datasets or upload custom ones, split the data, train various classification models, and evaluate their performance with real-time visual feedback.

## Features

- **No Backend Required:** Everything runs locally in your browser. All Machine Learning algorithms are implemented from scratch in pure JavaScript.
- **Multiple Datasets:** Includes 8 built-in datasets (Iris, Diabetes, Email Spam, Wine Quality, Heart Disease, Student Grades, Weather, Breast Cancer, Penguins) across various domains (Medical, NLP, Biology, etc.).
- **Custom CSV Upload:** Upload your own dataset via drag-and-drop or file selection.
- **Interactive ML Pipeline:**
  - **Step 1:** Load a dataset.
  - **Step 2:** Split into training and testing sets with a dynamic slider.
  - **Step 3:** Choose and train an algorithm (K-Nearest Neighbors, Decision Tree, Naïve Bayes, Logistic Regression).
  - **Step 4:** Evaluate results with accuracy rings, confusion matrix, 2D scatter plot projection, and a live prediction panel.
- **Export Results:** Download a detailed text report of your model's performance.

## Algorithms Implemented

1.  **K-Nearest Neighbors (KNN):** Simple, instance-based learning.
2.  **Decision Tree (CART):** Builds a tree based on Gini impurity.
3.  **Naïve Bayes (Gaussian):** Probabilistic classifier based on Bayes' theorem.
4.  **Logistic Regression:** Linear classifier optimized with gradient descent (One-vs-Rest for multiclass).

## Getting Started

1.  Clone or download this repository.
2.  Open the `PROJECT 2` folder.
3.  Double-click `index.html` to open it in any modern web browser.

## File Structure

-   `index.html`: The main user interface and application structure.
-   `style.css`: All styling, animations, and responsive design rules (Dark Glassmorphism theme).
-   `data.js`: Definitions for the built-in datasets, data generators, and utility functions for splitting and normalizing data.
-   `algorithms.js`: Pure JavaScript implementations of the classification algorithms and evaluation metrics (Confusion Matrix, Precision, Recall, F1).
-   `app.js`: Application logic, state management, UI interactions, and chart rendering logic.

## Usage

1.  **Select Dataset:** Click on a built-in dataset card or use the upload area to load your CSV. Review the data preview table.
2.  **Split Data:** Adjust the slider to determine how much data goes into the training set vs the testing set.
3.  **Train:** Select an algorithm from the options and click "Train Model".
4.  **Evaluate:** Review the performance metrics, confusion matrix, and scatter plot. Try out the prediction panel by adjusting feature values.

## License

This project was created as part of the DecodeLabS series.
