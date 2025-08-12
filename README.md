# Taiwan Nuclear Power Plants Planning

This web application visualizes population data around nuclear power plants in Taiwan. It allows users to:
- View population density using a heatmap
- Drag and drop circles to plan new nuclear power plant locations
- See population statistics within 30km and 80km radius of the plants
- Compare population coverage between different plant locations
- Quickly switch between different plant location scenarios using preset buttons

## Features

- Interactive map with OpenStreetMap base layer
- Population density heatmap visualization with toggle control
- Draggable circles for planning new plant locations:
  - 4 large circles (80km radius) with inner circles (30km radius)
  - 4 small circles (5km radius) for detailed planning
- Real-time population statistics calculation
- Preset location scenarios:
  - [A] Main circles at N1-N4 locations, small circles at southeast
  - [B] Main circles at southeast, small circles at N1-N4 locations
  - [C] All circles at southeast locations
- Support for multiple plant locations
- Toggle heatmap visibility

## Deployment

This application is deployed using GitHub Pages. To deploy your own version:

1. Fork this repository
2. Enable GitHub Pages in your repository settings
3. Select the main branch as the source
4. Your site will be available at `https://<your-username>.github.io/<repository-name>`

## Local Development

To run this locally:

1. Clone the repository
2. Open `index.html` in a web browser
3. Or use a local server:
   ```bash
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000`

## Project Structure

- `index.html` - Main application file
- `web/data/ghsl/taiwan_population_2d.json` - Population data
- `web/data/ghsl/metadata.json` - Data metadata
- `web/data/ghsl/taiwan_metadata.json` - Taiwan-specific metadata

## Data Source

Population data is sourced from the Global Human Settlement Layer (GHSL) dataset, processed and optimized for Taiwan.

## Controls

- **Drag and Drop**: Move any circle to a new location
- **Heatmap Toggle**: Show/hide population density heatmap
- **Preset Buttons**:
  - [A] Places main circles at existing nuclear plant locations (N1-N4) and small circles southeast of Taiwan
  - [B] Places main circles southeast of Taiwan and small circles at existing nuclear plant locations
  - [C] Places all circles southeast of Taiwan 