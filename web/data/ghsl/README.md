# GHSL Population Data for Web Application

This directory contains the Global Human Settlement Layer (GHSL) population data for Taiwan, prepared for web application use.

## Files

- `population_data.npz`: Compressed numpy array containing the population data
- `metadata.json`: JSON file containing metadata about the dataset

## Data Details

- Source: GHSL Population Grid 2025
- Resolution: 360m x 360m (downsampled from original 90m x 90m)
- Coverage: Taiwan and surrounding areas
- Format: Compressed numpy array (.npz)
- Coordinate System: WGS84 (EPSG:4326)

## Usage

1. Load the data in your web application:
```javascript
// Example JavaScript code to load the data
async function loadPopulationData() {
    const response = await fetch('data/ghsl/metadata.json');
    const metadata = await response.json();
    // Use metadata to properly interpret the population data
}
```

2. The population data is stored as a 2D array where each value represents the population count for a 360m x 360m grid cell.

## Data Processing Notes

- Original data was downsampled by a factor of 4 (2x2 cells combined)
- Population totals were preserved during downsampling
- Data is compressed to reduce file size
- Coordinate system matches the web map (WGS84)

## Maintenance

If you need to update this data:
1. Obtain new GHSL data
2. Run the downsampling script
3. Run this preparation script
4. Update the web application to use the new data files

## License

This data is derived from the GHSL dataset. Please ensure compliance with the original data license when using this data.
