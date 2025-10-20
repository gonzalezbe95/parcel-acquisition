Parcel Acquisition Widget

Parcel Acquisition Append Tool is a custom ArcGIS Experience Builder widget built with React. It allows users to append existing tax parcel data into a Realty Department’s Acquisition Layer, validate parcels, and ensure duplicates are not added.

🔹 Features

Validate input parcel IDs against a county’s parcel database

Check for already acquired parcels to avoid duplicates

Append new parcels to the acquisition layer

Update parcel fields (e.g., Status, Request Date) automatically

User-friendly interface with alerts for success/failure

🔹 Installation
Prerequisites

Node.js
 (v16+ recommended)

ArcGIS Experience Builder Developer Edition

Git

Setup Steps

Clone the repo

git clone https://github.com/gonzalezbe95/parcel-acquisition.git
cd parcel-acquisition


Install dependencies

npm install


Link the widget to Experience Builder

Copy or symlink the parcel-acquisition folder into your Experience Builder client/your-extensions/widgets/ directory.

Example path:

[ArcGIS Experience Builder]/client/your-extensions/widgets/parcel-acquisition


Start the Experience Builder developer server

npm start


Open http://localhost:3001
 to preview your widget in Experience Builder.

🔹 Usage

Open your ArcGIS Experience Builder project.

Add the Parcel Acquisition Append Tool widget to your app.

Enter parcel IDs (comma-separated), select a county, and choose a request date.

The widget will:

Validate parcels

Check for already acquired parcels

Append available parcels to the acquisition layer

Update the Status and Request Date fields

🔹 Notes

URLs for ArcGIS FeatureLayers in the code are example URLs. Replace them with your organization’s real FeatureLayer URLs when deploying.

Ensure your ArcGIS Enterprise or ArcGIS Online account has edit permissions on the target feature layers.

🔹 License

MIT License (or your preferred license)
