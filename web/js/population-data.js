// Population data handling module
class PopulationData {
    constructor() {
        this.data = null;
        this.metadata = null;
        this.loading = true;
        this.error = null;
    }

    async load() {
        try {
            console.log('=== Starting Population Data Loading ===');
            console.log('Step 1: Loading metadata...');
            
            // Load metadata first
            const metadataResponse = await fetch('web/data/ghsl/taiwan_metadata.json');
            if (!metadataResponse.ok) {
                throw new Error(`Failed to load metadata: ${metadataResponse.statusText}`);
            }
            this.metadata = await metadataResponse.json();
            
            // Dump metadata details
            console.log('=== Grid Metadata ===');
            console.log('Bounds:', {
                'min_lon': this.metadata.bounds.min_lon,
                'max_lon': this.metadata.bounds.max_lon,
                'min_lat': this.metadata.bounds.min_lat,
                'max_lat': this.metadata.bounds.max_lat
            });
            console.log('Dimensions:', {
                'width': this.metadata.dimensions.width,
                'height': this.metadata.dimensions.height,
                'total_cells': this.metadata.dimensions.width * this.metadata.dimensions.height
            });
            console.log('Resolution:', {
                'lon': this.metadata.resolution.lon,
                'lat': this.metadata.resolution.lat,
                'lon_km': this.metadata.resolution.lon * 111.32 * Math.cos(this.metadata.bounds.min_lat * Math.PI / 180),
                'lat_km': this.metadata.resolution.lat * 111.32
            });

            console.log('Step 2: Loading population data...');
            // Load population data
            const dataResponse = await fetch('web/data/ghsl/taiwan_population.npz');
            if (!dataResponse.ok) {
                throw new Error(`Failed to load population data: ${dataResponse.statusText}`);
            }
            const arrayBuffer = await dataResponse.arrayBuffer();
            console.log('Population data loaded:', {
                size: arrayBuffer.byteLength,
                'size in MB': (arrayBuffer.byteLength / (1024 * 1024)).toFixed(2)
            });
            
            console.log('Step 3: Parsing NPZ data...');
            // Parse the NPZ file
            this.data = await this.parseNPZ(arrayBuffer);
            
            // Dump population data statistics
            console.log('=== Population Data Statistics ===');
            const stats = this.calculateGridStatistics();
            console.log('Grid Statistics:', stats);
            
            // Dump sample grid cells
            console.log('=== Sample Grid Cells ===');
            this.dumpSampleGridCells(5, 5); // Dump 5x5 sample from center
            
            this.loading = false;
            console.log('=== Population Data Loading Complete ===');
        } catch (e) {
            console.error('Error in load():', e);
            this.error = e;
            this.loading = false;
            throw e;
        }
    }

    async parseNPZ(arrayBuffer) {
        console.log('Starting NPZ parsing...');
        
        // NPZ is a ZIP file containing numpy arrays
        // First, we need to extract the array data from the ZIP
        const zip = await JSZip.loadAsync(arrayBuffer);
        console.log('ZIP contents:', Object.keys(zip.files));
        
        // Get the first file in the ZIP (should be the array data)
        const arrayFile = Object.values(zip.files)[0];
        if (!arrayFile) {
            throw new Error('No array data found in NPZ file');
        }
        
        // Read the array data
        const arrayData = await arrayFile.async('arraybuffer');
        console.log('Array data size:', arrayData.byteLength);
        
        // Parse the numpy array format
        const dataView = new DataView(arrayData);
        
        // Read numpy array header
        const headerLength = dataView.getUint32(0, true);
        console.log('Numpy array header length:', headerLength);
        
        // Skip the header and read the actual data
        const dataLength = (arrayData.byteLength - headerLength) / 4; // 4 bytes per float32
        console.log('Calculated data length:', dataLength);
        
        if (dataLength <= 0 || dataLength > 1000000) { // Sanity check
            throw new Error(`Invalid data length: ${dataLength}`);
        }
        
        const populationData = new Float32Array(dataLength);
        
        console.log('Reading population values...');
        for (let i = 0; i < dataLength; i++) {
            populationData[i] = dataView.getFloat32(headerLength + i * 4, true);
        }
        
        console.log('NPZ parsing complete');
        console.log('Sample values:', {
            'first 5': Array.from(populationData.slice(0, 5)),
            'last 5': Array.from(populationData.slice(-5)),
            'max': Math.max(...populationData),
            'min': Math.min(...populationData),
            'non-zero': populationData.filter(x => x > 0).length
        });
        
        return populationData;
    }

    getPopulationAtPoint(lat, lng) {
        if (!this.data || !this.metadata) return 0;

        const { bounds, resolution, dimensions } = this.metadata;
        
        // Convert lat/lng to grid coordinates
        const x = Math.floor((lng - bounds.min_lon) / resolution.lon);
        const y = Math.floor((bounds.max_lat - lat) / Math.abs(resolution.lat));
        
        // Check if point is within bounds
        if (x < 0 || x >= dimensions.width || y < 0 || y >= dimensions.height) {
            return 0;
        }
        
        // Get population value
        const index = y * dimensions.width + x;
        return this.data[index] || 0;
    }

    getPopulationInRadius(centerLat, centerLng, radiusKm) {
        if (!this.data || !this.metadata) return 0;

        const { bounds, resolution, dimensions } = this.metadata;
        let totalPopulation = 0;

        // Calculate grid cells that could be within radius
        const latDelta = radiusKm / 111.32; // 1 degree of latitude is approximately 111.32 km
        const lonDelta = radiusKm / (111.32 * Math.cos(centerLat * Math.PI / 180));
        
        const minLat = centerLat - latDelta;
        const maxLat = centerLat + latDelta;
        const minLng = centerLng - lonDelta;
        const maxLng = centerLng + lonDelta;

        // Convert to grid coordinates
        const startX = Math.max(0, Math.floor((minLng - bounds.min_lon) / resolution.lon));
        const endX = Math.min(dimensions.width - 1, Math.floor((maxLng - bounds.min_lon) / resolution.lon));
        const startY = Math.max(0, Math.floor((bounds.max_lat - maxLat) / Math.abs(resolution.lat)));
        const endY = Math.min(dimensions.height - 1, Math.floor((bounds.max_lat - minLat) / Math.abs(resolution.lat)));

        // Sum population in cells within radius
        for (let y = startY; y <= endY; y++) {
            for (let x = startX; x <= endX; x++) {
                const cellLat = bounds.max_lat - (y + 0.5) * Math.abs(resolution.lat);
                const cellLng = bounds.min_lon + (x + 0.5) * resolution.lon;
                
                const distance = this.calculateDistance(centerLat, centerLng, cellLat, cellLng);
                if (distance <= radiusKm) {
                    const index = y * dimensions.width + x;
                    totalPopulation += this.data[index] || 0;
                }
            }
        }

        return totalPopulation;
    }

    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in km
        const dLat = this.toRad(lat2 - lat1);
        const dLon = this.toRad(lon2 - lon1);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    toRad(degrees) {
        return degrees * (Math.PI/180);
    }

    calculateGridStatistics() {
        if (!this.data) return null;
        
        const nonZeroValues = this.data.filter(x => x > 0);
        const totalPopulation = nonZeroValues.reduce((sum, val) => sum + val, 0);
        
        return {
            'total_cells': this.data.length,
            'non_zero_cells': nonZeroValues.length,
            'zero_cells': this.data.length - nonZeroValues.length,
            'total_population': totalPopulation,
            'max_population': Math.max(...this.data),
            'min_population': Math.min(...nonZeroValues),
            'mean_population': totalPopulation / nonZeroValues.length,
            'density_km2': totalPopulation / (this.metadata.dimensions.width * this.metadata.dimensions.height * 
                this.metadata.resolution.lon * 111.32 * Math.cos(this.metadata.bounds.min_lat * Math.PI / 180) * 
                Math.abs(this.metadata.resolution.lat) * 111.32)
        };
    }

    dumpSampleGridCells(rows, cols) {
        if (!this.data || !this.metadata) return;
        
        const centerX = Math.floor(this.metadata.dimensions.width / 2);
        const centerY = Math.floor(this.metadata.dimensions.height / 2);
        
        console.log('Sample grid cells around center:');
        for (let y = centerY - Math.floor(rows/2); y < centerY + Math.floor(rows/2); y++) {
            const row = [];
            for (let x = centerX - Math.floor(cols/2); x < centerX + Math.floor(cols/2); x++) {
                const index = y * this.metadata.dimensions.width + x;
                const lat = this.metadata.bounds.max_lat - (y + 0.5) * Math.abs(this.metadata.resolution.lat);
                const lng = this.metadata.bounds.min_lon + (x + 0.5) * this.metadata.resolution.lon;
                row.push({
                    'lat': lat.toFixed(4),
                    'lng': lng.toFixed(4),
                    'population': this.data[index]
                });
            }
            console.log(`Row ${y}:`, row);
        }
    }
}

// Export the class
window.PopulationData = PopulationData; 