# GHSL Population Data for Taiwan

This directory contains the Global Human Settlement Layer (GHSL) population data trimmed to Taiwan's boundaries.

## Files

- `taiwan_population.npz`: Compressed numpy array containing the population data for Taiwan
- `taiwan_metadata.json`: JSON file containing metadata about the dataset

## Data Details

- Source: GHSL Population Grid 2025
- Resolution: 360m x 360m (downsampled from original 90m x 90m)
- Coverage: Taiwan only (119.3°E to 122.0°E, 21.8°N to 25.4°N)
- Format: Compressed numpy array (.npz)
- Coordinate System: WGS84 (EPSG:4326)

## Usage

1. Load the data in your web application:
```javascript
// Example JavaScript code to load the data
async function loadTaiwanPopulationData() {
    const response = await fetch('data/ghsl/taiwan_metadata.json');
    const metadata = await response.json();
    // Use metadata to properly interpret the population data
}
```

2. The population data is stored as a 2D array where each value represents the population count for a 360m x 360m grid cell.

## Data Processing Notes

- Data is trimmed to Taiwan's bounding box
- Original data was downsampled by a factor of 4 (2x2 cells combined)
- Population totals were preserved during processing
- Data is compressed to reduce file size
- Coordinate system matches the web map (WGS84)

## Maintenance

If you need to update this data:
1. Obtain new GHSL data
2. Run the downsampling script
3. Run this trimming script
4. Update the web application to use the new data files

## License

This data is derived from the GHSL dataset. Please ensure compliance with the original data license when using this data.
