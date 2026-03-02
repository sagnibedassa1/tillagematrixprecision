
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { User as FirebaseUser } from 'firebase/auth';
import { FieldFeature, TillageType, SoilType, SimulationParams, ResidueManagement, WeatherDay } from '../types';
import { SOIL_INFO } from '../constants';
import { Map, Activity, Droplets, Thermometer, Sparkles, Sprout, Loader2, Edit, X, Check, PenTool, Target, Archive, RotateCcw, Filter, FlaskConical, MessageSquare, Info, Search, Plus, MapPin, Crosshair, Globe, Satellite, Map as MapIcon, Sliders, Navigation, AlertCircle, Circle, Hexagon, Calendar, Clock, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { FieldMapperChat } from './FieldMapperChat';

// Experimental Factor Options
const EXP_OPTIONS = {
    soilMoisture: ["15.4% (Dry)", "20.0% (Optimal)", "25.0% (High)", "28.6% (Saturated)"],
    soilPH: ["6.5 (Acidic)", "7.0 (Neutral)", "7.5 (Slightly Alkaline)", "7.8 (Alkaline)"],
    soilBulkDensity: ["1.2 g/cm³ (Low)", "1.3 g/cm³ (Medium)", "1.4 g/cm³ (High)"],
    soilConeIndex: ["500 kPa (Soft)", "1000 kPa (Medium)", "1500 kPa (Hard)", "1745 kPa (Very Hard)"],
    soilNutrients: ["Low (15/21/53 mg/kg)", "Medium (22/28/76 mg/kg)", "High (30/36/100 mg/kg)"],
    strawCoverage: ["Evenly distributed", "Uneven/Clumped", "Row Concentrated"],
    strawLength: ["Short (2-8 cm)", "Medium (8-12 cm)", "Long (12-18 cm)"],
    strawWetDensity: ["Low (3.5 kg/m³)", "Standard (4.377 kg/m³)", "High (5.0 kg/m³)"],
    strawDryDensity: ["Low (2.8 kg/m³)", "Standard (3.493 kg/m³)", "High (4.0 kg/m³)"]
};

const MOCK_FIELDS: FieldFeature[] = [
  {
    id: 'f1',
    name: 'North Block - Rice A',
    crop: 'Rice',
    areaHa: 12.5,
    stressScore: 0.15,
    status: 'Healthy',
    geometry: 'M10 10 H 90 V 90 H 10 L 10 10',
    centroid: { x: 50, y: 50 },
    sensorData: {
      moisture: [22, 21, 23, 22, 24],
      temp: [28, 29, 27, 28, 29],
      ndvi: [0.7, 0.72, 0.75, 0.76, 0.78],
      dates: ['06-01', '06-08', '06-15', '06-22', '06-29']
    },
    soilType: 'Clay Loam',
    elevation: 45,
    tillageStrategy: TillageType.CONVENTIONAL_ROTARY,
    residueStrategy: ResidueManagement.BASE_SPATIAL,
    soilMoisture: "20.0% (Optimal)",
    soilPH: "7.0 (Neutral)",
    soilNutrients: "Medium (22/28/76 mg/kg)",
    notes: 'Drainage improved in NE corner. Monitor for salinity.',
    archived: false,
    owner: 'Dr. Zhang',
    created: '2024-01-15',
    lastModified: '2024-06-29'
  },
  {
    id: 'f2',
    name: 'East Block - Wheat B',
    crop: 'Wheat',
    areaHa: 8.2,
    stressScore: 0.65,
    status: 'Stress Watch',
    geometry: 'M10 10 H 90 V 90 H 10 L 10 10',
    centroid: { x: 50, y: 50 },
    sensorData: {
      moisture: [18, 16, 15, 14, 13],
      temp: [15, 16, 18, 19, 21],
      ndvi: [0.6, 0.58, 0.55, 0.52, 0.50],
      dates: ['11-01', '11-08', '11-15', '11-22', '11-29']
    },
    soilType: 'Sandy Loam',
    elevation: 48,
    tillageStrategy: TillageType.NO_STUBBLE_SPREADING,
    residueStrategy: ResidueManagement.FILM_MULCHING,
    soilMoisture: "15.4% (Dry)",
    strawCoverage: "Row Concentrated",
    archived: false,
    owner: 'Dr. Chen',
    created: '2024-10-01',
    lastModified: '2024-11-29'
  },
  {
    id: 'f3',
    name: 'South Block - Fallow',
    crop: 'Fallow',
    areaHa: 5.5,
    stressScore: 0.05,
    status: 'Healthy',
    geometry: 'M10 10 H 90 V 90 H 10 L 10 10',
    centroid: { x: 50, y: 50 },
    sensorData: {
      moisture: [15, 15, 16, 16, 15],
      temp: [20, 21, 22, 21, 20],
      ndvi: [0.2, 0.22, 0.21, 0.23, 0.22],
      dates: ['03-01', '03-08', '03-15', '03-22', '03-29']
    },
    soilType: 'Silt',
    elevation: 42,
    tillageStrategy: TillageType.TOPSOIL_SHALLOW,
    residueStrategy: ResidueManagement.DECOMPOSER_AGENT,
    soilBulkDensity: "1.4 g/cm³ (High)",
    archived: false,
    owner: 'System',
    created: '2024-02-15',
    lastModified: '2024-03-29'
  }
];

const getMockWeatherForecast = (): WeatherDay[] => {
    const today = new Date();
    const days: WeatherDay[] = [];
    
    for (let i = 7; i < 14; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const seed = d.getTime();
        const rand = (Math.sin(seed) + 1) / 2;
        const isRainy = rand > 0.7;
        const isSunny = rand < 0.4;
        days.push({
            date: d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }),
            tempMax: Math.round(20 + rand * 15),
            tempMin: Math.round(10 + rand * 10),
            precipProb: isRainy ? Math.round(50 + rand * 50) : Math.round(rand * 30),
            windSpeed: Math.round(5 + rand * 20),
            condition: isRainy ? 'Rainy' : isSunny ? 'Sunny' : 'Cloudy'
        });
    }
    return days;
};

// Helper to calculate Area and Centroid from polygon points
const calculateGeoStats = (points: {x: number, y: number}[], width: number, height: number, shape: 'polygon' | 'circle' = 'polygon', circleRadius?: number) => {
    const scaleX = 1000 / width; 
    const scaleY = 1000 / height;

    if (shape === 'circle' && circleRadius && points.length > 0) {
        // Circle Calculation
        const r = circleRadius * Math.max(scaleX, scaleY); // Approximate
        const area = Math.PI * r * r; 
        const cx = points[0].x * scaleX;
        const cy = points[0].y * scaleY;
        
        const centroidPct = {
            x: (cx / 1000) * 100,
            y: (cy / 1000) * 100
        };
        // Normalize area
        const areaHa = Number((area / 10000).toFixed(2));
         return { areaHa: Math.max(0.1, areaHa), centroid: centroidPct };
    }

    // Polygon Calculation
    let area = 0;
    let cx = 0;
    let cy = 0;
    const scaledPoints = points.map(p => ({ x: p.x * scaleX, y: p.y * scaleY }));
    for (let i = 0; i < scaledPoints.length; i++) {
        const j = (i + 1) % scaledPoints.length;
        const p1 = scaledPoints[i];
        const p2 = scaledPoints[j];
        const cross = (p1.x * p2.y - p2.x * p1.y);
        area += cross;
        cx += (p1.x + p2.x) * cross;
        cy += (p1.y + p2.y) * cross;
    }
    const signedArea = area / 2;
    area = Math.abs(signedArea);
    if (area !== 0) {
        cx = cx / (6 * signedArea);
        cy = cy / (6 * signedArea);
    } else {
        cx = scaledPoints[0].x;
        cy = scaledPoints[0].y;
    }
    const centroidPct = {
        x: (cx / 1000) * 100,
        y: (cy / 1000) * 100
    };
    const areaHa = Number((area / 10000).toFixed(2));
    return { areaHa: Math.max(0.1, areaHa), centroid: centroidPct };
};

// Helper to sanitize AI JSON output
const cleanJsonString = (text: string): string => {
    if (!text) return '{}';
    let cleaned = text.trim();
    if (cleaned.startsWith('```json')) {
        cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    return cleaned;
};

// --- Advanced Search Types & Utilities ---

interface SearchResult {
    display_name: string;
    lat: string;
    lon: string;
    type: string;
    address?: any;
    distance?: number; 
}

interface SearchFilters {
    radiusKm: number;
    category: 'all' | 'farm' | 'water' | 'processing' | 'poi';
}

interface NotificationState {
    show: boolean;
    message: string;
    type: 'success' | 'error' | 'info';
}

const parseCoordinates = (input: string): { lat: number, lng: number } | null => {
    const decimalRegex = /^(-?\d+(\.\d+)?)[,\s]+(-?\d+(\.\d+)?)$/;
    const decimalMatch = input.match(decimalRegex);
    if (decimalMatch) {
        return { lat: parseFloat(decimalMatch[1]), lng: parseFloat(decimalMatch[3]) };
    }
    try {
        if (input.includes('°')) {
            const parts = input.split(/[,]+/);
            if (parts.length === 2) {
                const parsePart = (str: string) => {
                    const clean = str.trim().toUpperCase();
                    const num = parseFloat(clean.replace(/[^\d.]/g, ''));
                    if (clean.includes('S') || clean.includes('W')) return -num;
                    return num;
                };
                return { lat: parsePart(parts[0]), lng: parsePart(parts[1]) };
            }
        }
    } catch (e) { return null; }
    return null;
};

interface Props {
  onSimulate?: (params: SimulationParams) => void;
  user?: FirebaseUser | null;
}

export const FieldMapperDashboard: React.FC<Props> = ({ onSimulate, user }) => {
    const [fields, setFields] = useState<FieldFeature[]>(MOCK_FIELDS);
    const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [noteDraft, setNoteDraft] = useState('');
    const [viewArchived, setViewArchived] = useState(false);
    const [weather, setWeather] = useState<WeatherDay[]>([]);
    const [soilFilter, setSoilFilter] = useState<SoilType | 'ALL'>('ALL');
    const [fieldSearchTerm, setFieldSearchTerm] = useState(''); 
    const [showChat, setShowChat] = useState(false);
    const analysisRef = useRef<HTMLDivElement>(null);
    const chatRef = useRef<HTMLDivElement>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<Partial<FieldFeature>>({});
    
    // Notification System
    const [notification, setNotification] = useState<NotificationState>({ show: false, message: '', type: 'info' });

    // Drawing State
    const [drawMode, setDrawMode] = useState(false);
    const [drawTool, setDrawTool] = useState<'polygon' | 'circle'>('polygon');
    const [drawPoints, setDrawPoints] = useState<{x: number, y: number}[]>([]);
    const [drawPaused, setDrawPaused] = useState(false);
    const [cursorPos, setCursorPos] = useState({x: 0, y: 0});

    // Map Layers
    const [showFilters, setShowFilters] = useState(false);
    const [searchFilters, setSearchFilters] = useState<SearchFilters>({ radiusKm: 10, category: 'all' });
    
    // --- Advanced Map Search States ---
    const [locationQuery, setLocationQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [detectedInputType, setDetectedInputType] = useState<'text' | 'coordinate'>('text');
    const [searchLanguage, setSearchLanguage] = useState('en'); 
    
    const [mapViewMode, setMapViewMode] = useState<'satellite' | 'terrain' | 'street'>('satellite');
    
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const isMounted = useRef(true);

    useEffect(() => {
        isMounted.current = true;
        return () => { isMounted.current = false; };
    }, []);

    // Helper to show notification
    const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
        setNotification({ show: true, message, type });
        setTimeout(() => {
            if (isMounted.current) setNotification(prev => ({ ...prev, show: false }));
        }, 4000);
    };

    const displayedFields = fields.filter(f => {
        const matchesArchive = viewArchived ? f.archived : !f.archived;
        const matchesSoil = soilFilter === 'ALL' || f.soilType === soilFilter;
        const searchLower = fieldSearchTerm.toLowerCase();
        const matchesSearch = !fieldSearchTerm || f.name.toLowerCase().includes(searchLower) || f.crop.toLowerCase().includes(searchLower) || f.status.toLowerCase().includes(searchLower);
        return matchesArchive && matchesSoil && matchesSearch;
    });

    const selectedField = fields.find(f => f.id === selectedFieldId);

    useEffect(() => {
        if (selectedField) {
            setNoteDraft(selectedField.notes || '');
            setIsEditing(false); 
            setDrawMode(false);
            setEditForm(selectedField);
            setWeather(getMockWeatherForecast());
            setShowChat(false);
        }
    }, [selectedField]);

    // --- Search Logic ---
    useEffect(() => {
        const coords = parseCoordinates(locationQuery);
        setDetectedInputType(coords ? 'coordinate' : 'text');
        const timer = setTimeout(async () => {
            if (locationQuery.length > 2) {
                setIsSearching(true);
                try {
                    let url = '';
                    if (coords) {
                        url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}&zoom=10&accept-language=${searchLanguage}`;
                        const response = await fetch(url);
                        const data = await response.json();
                        if (isMounted.current) {
                            setSearchResults([{
                                display_name: data.display_name || `Coordinates: ${coords.lat}, ${coords.lng}`,
                                lat: coords.lat.toString(),
                                lon: coords.lng.toString(),
                                type: 'coordinate',
                                address: data.address
                            }]);
                        }
                    } else {
                        const categoryParam = searchFilters.category !== 'all' ? `&featuretype=${searchFilters.category === 'water' ? 'river' : 'settlement'}` : ''; 
                        url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationQuery)}&accept-language=${searchLanguage}&limit=5${categoryParam}`;
                        const response = await fetch(url);
                        const data = await response.json();
                        const filtered = data.filter((item: any) => true);
                        if (isMounted.current) setSearchResults(filtered);
                    }
                } catch (e) {
                    console.error("Search failed", e);
                } finally {
                    if (isMounted.current) setIsSearching(false);
                }
            } else {
                setSearchResults([]);
                setIsSearching(false);
            }
        }, 600);
        return () => clearTimeout(timer);
    }, [locationQuery, searchFilters, searchLanguage]);

    const handleLocationSelect = (result: SearchResult) => {
        setLocationQuery('');
        setSearchResults([]);
        setIsSearching(false);
        showNotification(`Navigated to: ${result.display_name.split(',')[0]}`, 'success');
        if (isEditing && selectedFieldId) {
             handleInputChange('name', `Field near ${result.display_name.split(',')[0]}`);
        }
    };

    const handleGeolocation = () => {
        if (!navigator.geolocation) {
            showNotification("Geolocation is not supported by your browser", 'error');
            return;
        }
        setIsSearching(true);
        showNotification("Acquiring satellite lock...", 'info');
        navigator.geolocation.getCurrentPosition(async (position) => {
            const { latitude, longitude } = position.coords;
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=${searchLanguage}`);
                const data = await response.json();
                if (isMounted.current && data.display_name) {
                    handleLocationSelect({
                        display_name: data.display_name,
                        lat: latitude.toString(),
                        lon: longitude.toString(),
                        type: 'current_location'
                    });
                }
            } catch (e) {
                console.error("Geocoding failed", e);
                showNotification(`Location found: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`, 'success');
            } finally {
                setIsSearching(false);
            }
        }, (error) => {
            console.error("Geo error", error);
            showNotification("Unable to retrieve your location. Check permissions.", 'error');
            setIsSearching(false);
        });
    };

    // --- Field Management ---
    const handleAddField = () => {
        const newId = `f${Date.now()}`;
        const newField: FieldFeature = {
            id: newId,
            name: 'New Field Asset',
            crop: 'Fallow',
            areaHa: 0,
            stressScore: 0,
            status: 'Healthy',
            geometry: '', 
            centroid: { x: 50, y: 50 },
            sensorData: {
                moisture: [20, 20, 20, 20, 20],
                temp: [25, 25, 25, 25, 25],
                ndvi: [0.3, 0.3, 0.3, 0.3, 0.3],
                dates: ['01-01', '01-08', '01-15', '01-22', '01-29']
            },
            soilType: SoilType.CLAY_LOAM,
            tillageStrategy: TillageType.CONVENTIONAL_ROTARY,
            residueStrategy: ResidueManagement.BASE_SPATIAL,
            created: new Date().toISOString().split('T')[0],
            lastModified: new Date().toISOString().split('T')[0],
            owner: user?.email || 'System',
            archived: false,
            elevation: 10,
            // Defaults for experimental factors
            soilMoisture: "20.0% (Optimal)",
            soilPH: "7.0 (Neutral)",
            soilBulkDensity: "1.3 g/cm³ (Medium)",
            soilConeIndex: "1000 kPa (Medium)",
            soilNutrients: "Medium (22/28/76 mg/kg)",
            strawCoverage: "Evenly distributed",
            strawLength: "Medium (8-12 cm)",
            strawWetDensity: "Standard (4.377 kg/m³)",
            strawDryDensity: "Standard (3.493 kg/m³)"
        };
        setFields(prev => [newField, ...prev]);
        setSelectedFieldId(newId);
        setEditForm(newField);
        setIsEditing(true);
        showNotification("New field draft created. Draw boundary to initialize.", 'info');
    };

    const handleEditClick = () => {
        if (!selectedField) return;
        setEditForm({ ...selectedField });
        setIsEditing(true);
        setDrawMode(false);
    };

    const handleCancelEdit = () => {
        if (!selectedField) return;
        setIsEditing(false);
        setEditForm(selectedField);
    };

    const handleSaveEdit = () => {
        if (!selectedFieldId || !editForm) return;
        setFields(prev => prev.map(f => f.id === selectedFieldId ? { ...f, ...editForm, lastModified: new Date().toISOString().split('T')[0] } as FieldFeature : f));
        setIsEditing(false);
        showNotification("Field attributes updated successfully.", 'success');
    };

    const handleToggleArchive = () => {
        if (!selectedFieldId) return;
        setFields(prev => prev.map(f => f.id === selectedFieldId ? { ...f, archived: !f.archived } : f));
        showNotification(selectedField?.archived ? "Field restored from archive." : "Field moved to archive.", 'info');
        setSelectedFieldId(null);
    };

    const handleInputChange = (field: keyof FieldFeature, value: any) => {
        setEditForm(prev => ({ ...prev, [field]: value }));
    };

    // --- Drawing Tools ---
    const startDrawing = (tool: 'polygon' | 'circle') => {
        setDrawTool(tool);
        setDrawMode(true);
        setDrawPoints([]);
        setDrawPaused(false);
        setIsEditing(false);
        showNotification(`Drawing Mode: ${tool === 'circle' ? 'Click center then edge' : 'Click points to trace shape'}.`, 'info');
    };

    const handleDrawClick = (e: React.MouseEvent) => {
        if (!drawMode) return;
        if (mapContainerRef.current) {
            const rect = mapContainerRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            if (drawTool === 'circle') {
                if (drawPoints.length === 0) {
                    // Set center
                    setDrawPoints([{x, y}]);
                } else {
                    // Finish circle
                    finishDrawing();
                }
            } else {
                // Polygon point
                if (drawPaused) setDrawPaused(false);
                setDrawPoints(prev => [...prev, {x, y}]);
            }
        }
    };

    const handleDrawMove = (e: React.MouseEvent) => {
        if (drawMode && !drawPaused && mapContainerRef.current) {
            const rect = mapContainerRef.current.getBoundingClientRect();
            setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        }
    };

    const finishDrawing = () => {
        if (drawPoints.length < 1 || !mapContainerRef.current) {
            setDrawMode(false);
            return;
        }
        const rect = mapContainerRef.current.getBoundingClientRect();
        let path = '';
        let stats = { areaHa: 0, centroid: {x: 50, y: 50} };

        if (drawTool === 'circle' && drawPoints.length > 0) {
            const center = drawPoints[0];
            const radius = Math.sqrt(Math.pow(cursorPos.x - center.x, 2) + Math.pow(cursorPos.y - center.y, 2));
            // Create a path approximation of circle (32 points)
            const pts = [];
            for (let i=0; i<32; i++) {
                const angle = (i / 32) * Math.PI * 2;
                pts.push({
                    x: center.x + radius * Math.cos(angle),
                    y: center.y + radius * Math.sin(angle)
                });
            }
            stats = calculateGeoStats(pts, rect.width, rect.height, 'circle', radius);
            const normPts = pts.map(p => ({ x: (p.x/rect.width)*100, y: (p.y/rect.height)*100 }));
            path = `M${normPts.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')} Z`;
            
        } else {
            // Polygon
            if (drawPoints.length < 3) {
                setDrawMode(false);
                return;
            }
            stats = calculateGeoStats(drawPoints, rect.width, rect.height, 'polygon');
            const normalizedPoints = drawPoints.map(p => ({ x: (p.x / rect.width) * 100, y: (p.y / rect.height) * 100 }));
            path = `M${normalizedPoints.map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L')} Z`;
        }

        if (selectedFieldId) {
            setFields(prev => prev.map(f => f.id === selectedFieldId ? { 
                ...f, 
                geometry: path, 
                areaHa: stats.areaHa, 
                centroid: stats.centroid, 
                lastModified: new Date().toISOString().split('T')[0] 
            } : f));
            showNotification(`Geometry updated. Calculated Area: ${stats.areaHa} ha`, 'success');
        }
        setDrawMode(false);
        setDrawPoints([]);
    };

    const handleRunScenario = () => {
        if (!selectedField || !onSimulate) return;
        const params: SimulationParams = {
            tillage: selectedField.tillageStrategy || TillageType.CONVENTIONAL_ROTARY,
            residue: selectedField.residueStrategy || ResidueManagement.BASE_SPATIAL,
            soil: (selectedField.soilType as SoilType) || SoilType.CLAY_LOAM,
            areaHa: selectedField.areaHa,
            years: 5,
            priority: 'BALANCED',
            soilMoisture: selectedField.soilMoisture || "20.0% (Optimal)",
            soilPH: selectedField.soilPH || "7.0 (Neutral)",
            soilBulkDensity: selectedField.soilBulkDensity || "1.3 g/cm³ (Medium)",
            soilConeIndex: selectedField.soilConeIndex || "1000 kPa (Medium)",
            soilNutrients: selectedField.soilNutrients || "Medium (22/28/76 mg/kg)",
            strawCoverage: selectedField.strawCoverage || "Evenly distributed",
            strawLength: selectedField.strawLength || "Medium (8-12 cm)",
            strawWetDensity: selectedField.strawWetDensity || "Standard (4.377 kg/m³)",
            strawDryDensity: selectedField.strawDryDensity || "Standard (3.493 kg/m³)",
            avgTemperature: 15.5,
            annualRainfall: 1100,
            fertilizerN: 120,
            fertilizerP: 60,
            fertilizerK: 40,
            fertilizerTiming: "Split Application (50/50)",
            fertilizerForm: "Granular (Urea/DAP)"
        };
        onSimulate(params);
        showNotification("Initializing simulation context from field data...", 'success');
    };

    const handleAnalyzeField = async () => {
        if (!selectedFieldId) return;
        const field = fields.find(f => f.id === selectedFieldId);
        if (!field) return;

        setIsAnalyzing(true);
        if (analysisRef.current) {
            analysisRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        
        try {
            const avgTemp = field.sensorData.temp.length > 0 ? (field.sensorData.temp.reduce((a, b) => a + b, 0) / field.sensorData.temp.length).toFixed(1) : "N/A";
            const avgMoisture = field.sensorData.moisture.length > 0 ? (field.sensorData.moisture.reduce((a, b) => a + b, 0) / field.sensorData.moisture.length).toFixed(1) : "N/A";

            const lastDateStr = field.sensorData.dates.length > 0 ? field.sensorData.dates[field.sensorData.dates.length - 1] : new Date().toISOString().split('T')[0];
            const currentYear = new Date().getFullYear();
            const lastDate = new Date(`${currentYear}-${lastDateStr}`);
            const month = lastDate.getMonth();
            let stage = "Growth Stage Unknown";
            if (field.crop === 'Rice') {
                if (month >= 4 && month <= 6) stage = "Vegetative (Tillering)";
                else if (month >= 7 && month <= 8) stage = "Reproductive (Panicle Initiation)";
                else if (month >= 9 && month <= 10) stage = "Ripening / Harvest";
                else stage = "Fallow / Pre-planting";
            } else if (field.crop === 'Wheat') {
                if (month >= 10 || month <= 0) stage = "Vegetative (Seedling/Tillering)";
                else if (month >= 1 && month <= 3) stage = "Reproductive (Jointing/Booting)";
                else if (month >= 4 && month <= 5) stage = "Ripening (Grain Filling)";
                else stage = "Fallow";
            } else if (field.crop === 'Fallow') {
                stage = "Resting Phase";
            }

            const forecastSummary = weather.slice(0, 3).map(d => `${d.date}: ${d.condition} (${d.tempMax}/${d.tempMin}°C)`).join(', ');

            if (process.env.API_KEY) {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                
                const prompt = `Perform a comprehensive agronomic analysis and 'Crop Scouting' report for the field "${field.name}".

**Field Diagnostics Context:**
- **Target Crop:** ${field.crop} (Current Stage: ${stage})
- **Soil Biophysics:** ${field.soilType} (Inferred: ${SOIL_INFO[field.soilType as SoilType] || 'Standard Profile'})
- **Operational Strategy:** 
  - Tillage: ${field.tillageStrategy}
  - Residue: ${field.residueStrategy}
  - Straw Coverage: ${field.strawCoverage || 'Standard'}
  - Soil Density: ${field.soilBulkDensity || 'Standard'}
- **Real-Time Telemetry:** 
  - Avg Temperature: ${avgTemp}°C
  - Avg Soil Moisture: ${avgMoisture}%
- **Environmental Forecast:** ${forecastSummary}

**Objectives:**
1. **Growth Stage Analysis:** Evaluate crop health specifically for the "${stage}" phase. Are current moisture (${avgMoisture}%) and temperature (${avgTemp}°C) levels optimal for this stage?
2. **Strategy Audit:** Critically assess if "${field.tillageStrategy}" is appropriate for "${field.soilType}" soil under current weather conditions. Identify compaction or erosion risks based on the experimental factors like density and coverage.
3. **Recommendations:** Provide 3 actionable, stage-specific agronomic recommendations.

**Output Schema (JSON):**
{
  "title": "Short, professional title (e.g., 'Scouting Report: Moisture Deficit')",
  "content": "Detailed analysis in Markdown. Include specific recommendations.",
  "soilZones": [ { "name": "Zone Name", "description": "Short description", "color": "HexCode", "x": 0-100, "y": 0-100, "r": 0-50 } ]
}`;
                
                const response = await ai.models.generateContent({
                    model: 'gemini-3-flash-preview',
                    contents: prompt,
                    config: {
                        responseMimeType: "application/json",
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING },
                                content: { type: Type.STRING },
                                soilZones: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            name: { type: Type.STRING },
                                            description: { type: Type.STRING },
                                            color: { type: Type.STRING },
                                            x: { type: Type.NUMBER },
                                            y: { type: Type.NUMBER },
                                            r: { type: Type.NUMBER },
                                        },
                                        required: ["name", "description", "color", "x", "y", "r"]
                                    }
                                }
                            },
                            required: ["title", "content"]
                        }
                    }
                });

                const jsonStr = response.text;
                if (jsonStr && isMounted.current) {
                    try {
                        const analysisResult = JSON.parse(cleanJsonString(jsonStr));
                        setFields(prev => prev.map(f => f.id === selectedFieldId ? { ...f, analysis: analysisResult } : f));
                        showNotification("Analysis complete. Insights generated.", 'success');
                    } catch (e) {
                        console.error("Failed to parse AI response:", e);
                        showNotification("AI response malformed. Please try again.", 'error');
                    }
                }
            } else {
                 await new Promise(resolve => setTimeout(resolve, 2000));
                 if (!isMounted.current) return;
                 const mockAnalysis = {
                     title: `Demo Scouting: ${field.status} Condition Assessment`,
                     content: `### ⚠️ Demo Mode Active
                     
**Agronomic Assessment:**
Since no API Key is present, this is a simulated analysis based on the field's sensor data.
- **Moisture:** Levels are at an average of ${avgMoisture}%. 
- **Vegetation Index:** NDVI is tracking normally for the ${stage} stage.
- **Forecast:** The upcoming weather (${weather[0]?.condition || 'Variable'}) should be monitored.
- **Strategy Check:** The current strategy **${field.tillageStrategy}** is generally acceptable, but ensure it does not compromise moisture retention in this **${field.soilType}** profile.

**Recommendations:**
1. **Maintain current tillage:** The soil structure appears resilient.
2. **Monitor Nitrogen:** Ensure fertilization aligns with the vegetative stage.
3. **Residue Management:** Consider ${field.residueStrategy || "updating your residue strategy"} to improve SOC.
                     `,
                     soilZones: [
                         { name: "Zone 1", description: "High Organic Matter", color: "#10b981", x: 30, y: 30, r: 25 },
                         { name: "Zone 2", description: "Compaction Risk", color: "#f59e0b", x: 70, y: 70, r: 20 }
                     ]
                 };
                 setFields(prev => prev.map(f => f.id === selectedFieldId ? { ...f, analysis: mockAnalysis } : f));
                 showNotification("Demo analysis generated (No API Key).", 'info');
            }

        } catch (e) {
            console.error("Analysis failed:", e);
            showNotification("Analysis process failed. Check connection.", 'error');
        } finally {
            if (isMounted.current) {
                setIsAnalyzing(false);
            }
        }
    };

    // Define background styles for different map modes
    const getMapBackground = () => {
        switch (mapViewMode) {
            case 'satellite': return 'bg-slate-900';
            case 'terrain': return 'bg-[#e4e2d6]';
            case 'street': return 'bg-slate-100';
            default: return 'bg-slate-900';
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px)] relative">
            
            {/* Notification Toast */}
            {notification.show && (
                <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-[60] px-4 py-3 rounded-lg shadow-xl flex items-center gap-3 transition-all animate-in fade-in slide-in-from-top-4 ${
                    notification.type === 'success' ? 'bg-emerald-600 text-white' : 
                    notification.type === 'error' ? 'bg-red-600 text-white' : 
                    'bg-slate-800 text-white'
                }`}>
                    {notification.type === 'success' && <Check size={18} />}
                    {notification.type === 'error' && <AlertCircle size={18} />}
                    {notification.type === 'info' && <Info size={18} />}
                    <span className="text-sm font-medium">{notification.message}</span>
                    <button onClick={() => setNotification(prev => ({...prev, show: false}))} className="ml-2 opacity-60 hover:opacity-100"><X size={14} /></button>
                </div>
            )}

            {/* Field List */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full max-h-[calc(100vh-100px)]">
                <div className="p-4 border-b border-slate-200 bg-slate-50 space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <Map size={18} className="text-blue-500" />
                            Field Assets
                        </h3>
                        <div className="flex gap-2">
                             <button 
                                onClick={handleAddField}
                                className="p-1.5 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
                                title="Create New Field"
                            >
                                <Plus size={16} />
                            </button>
                            <button 
                                onClick={() => setViewArchived(!viewArchived)}
                                className={`p-1.5 rounded-md transition-colors ${viewArchived ? 'bg-slate-200 text-slate-700' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'}`}
                                title={viewArchived ? "Show Active Fields" : "Show Archived Fields"}
                            >
                                <Archive size={16} />
                            </button>
                        </div>
                    </div>
                    
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                            <input 
                                type="text"
                                placeholder="Filter local fields..."
                                value={fieldSearchTerm}
                                onChange={(e) => setFieldSearchTerm(e.target.value)}
                                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                         <div className="relative group shrink-0">
                            <select 
                                value={soilFilter}
                                onChange={(e) => setSoilFilter(e.target.value as SoilType | 'ALL')}
                                className={`appearance-none pl-3 pr-6 py-1.5 text-xs font-medium border rounded-lg transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent max-w-[120px] truncate ${soilFilter !== 'ALL' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'}`}
                            >
                                <option value="ALL">All Soils</option>
                                {Object.values(SoilType).map(s => (<option key={s} value={s}>{s}</option>))}
                            </select>
                        </div>
                    </div>
                </div>
                {viewArchived && (
                    <div className="bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-500 flex items-center justify-center border-b border-slate-200">
                        <Archive size={12} className="mr-2" /> Viewing Archived Fields
                    </div>
                )}
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {displayedFields.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-10 text-slate-400 text-sm h-full">
                            <Filter size={32} className="mb-2 opacity-50"/>
                            <p>No matching fields found.</p>
                            <button onClick={handleAddField} className="mt-4 text-blue-600 hover:underline text-xs font-bold">Create new field?</button>
                        </div>
                    )}
                    {displayedFields.map(field => (
                        <div 
                            key={field.id}
                            onClick={() => setSelectedFieldId(field.id)}
                            className={`p-4 rounded-lg cursor-pointer border transition-all ${selectedFieldId === field.id ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-300' : 'bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50'}`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-slate-700 text-sm">{field.name}</h4>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${field.status === 'Healthy' ? 'bg-green-100 text-green-700' : field.status === 'Stress Watch' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>{field.status}</span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-slate-500">
                                <span className="flex items-center gap-1"><Sprout size={12}/> {field.crop}</span>
                                <span className="flex items-center gap-1"><Activity size={12}/> {field.areaHa} ha</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Viz Area */}
            <div className="lg:col-span-2 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                {selectedField ? (
                    <>
                        <div ref={mapContainerRef} className={`${getMapBackground()} rounded-xl p-6 text-white relative overflow-visible min-h-[500px] flex flex-col justify-between shadow-lg border border-slate-200 transition-colors duration-500 group/map`}>
                             
                             {/* --- Advanced Map Search Bar & Controls --- */}
                             <div className="absolute top-4 left-4 right-4 z-30 flex flex-col sm:flex-row justify-between gap-3 pointer-events-none">
                                <div className="pointer-events-auto relative w-full sm:max-w-md group">
                                    <div className="relative flex items-center shadow-xl rounded-xl bg-white/95 backdrop-blur-md border border-slate-200 transition-all focus-within:ring-2 focus-within:ring-blue-500">
                                        <div className="pl-3 pr-2 text-slate-400">
                                            {detectedInputType === 'coordinate' ? <Navigation size={16} className="text-blue-500" /> : <Search size={16} />}
                                        </div>
                                        <input 
                                            type="text" 
                                            placeholder="Search places, coords (DD/DMS) or keywords..."
                                            className="w-full py-3 pr-2 bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                                            value={locationQuery}
                                            onChange={(e) => setLocationQuery(e.target.value)}
                                        />
                                        {locationQuery && (
                                            <button onClick={() => setLocationQuery('')} className="p-2 text-slate-400 hover:text-slate-600 transition-colors"><X size={14} /></button>
                                        )}
                                        <div className="h-6 w-px bg-slate-200 mx-1"></div>
                                        <button 
                                            onClick={() => setShowFilters(!showFilters)}
                                            className={`p-2.5 mx-1 rounded-lg transition-colors ${showFilters ? 'bg-blue-100 text-blue-600' : 'text-slate-500 hover:bg-slate-100'}`}
                                            title="Advanced Filters"
                                        >
                                            <Sliders size={16} />
                                        </button>
                                        <button
                                            onClick={() => setSearchLanguage(prev => prev === 'en' ? 'zh' : 'en')}
                                            className="p-2.5 mr-1 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-100 transition-colors uppercase w-10 border border-slate-100"
                                            title={`Language: ${searchLanguage === 'en' ? 'English' : 'Chinese'}`}
                                        >
                                            {searchLanguage}
                                        </button>
                                    </div>

                                    {/* Advanced Filter Panel */}
                                    {showFilters && (
                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 p-4 z-40 animate-in fade-in slide-in-from-top-2">
                                            <h4 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2"><Filter size={12} /> Search Filters</h4>
                                            
                                            <div className="space-y-4">
                                                <div>
                                                    <div className="flex justify-between text-xs mb-1">
                                                        <span className="text-slate-600 font-medium">Search Radius</span>
                                                        <span className="text-blue-600 font-bold">{searchFilters.radiusKm} km</span>
                                                    </div>
                                                    <input 
                                                        type="range" 
                                                        min="1" max="100" 
                                                        value={searchFilters.radiusKm} 
                                                        onChange={(e) => setSearchFilters(prev => ({ ...prev, radiusKm: parseInt(e.target.value) }))}
                                                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                                                    />
                                                </div>

                                                <div>
                                                    <label className="text-xs text-slate-600 font-medium block mb-1">Category / Context</label>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {(['all', 'farm', 'water', 'processing', 'poi'] as const).map(cat => (
                                                            <button
                                                                key={cat}
                                                                onClick={() => setSearchFilters(prev => ({...prev, category: cat}))}
                                                                className={`px-2 py-1.5 text-xs rounded-md border capitalize transition-all ${searchFilters.category === cat ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-white'}`}
                                                            >
                                                                {cat}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Search Results Dropdown */}
                                    {searchResults.length > 0 && isSearching && (
                                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden max-h-80 overflow-y-auto z-50">
                                            <div className="bg-slate-50 px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 flex justify-between">
                                                <span>{searchResults.length} Results Found</span>
                                                {detectedInputType === 'coordinate' && <span className="text-blue-600 flex items-center gap-1"><Navigation size={10}/> Coordinate Match</span>}
                                            </div>
                                            {searchResults.map((result, idx) => (
                                                <div key={idx} className="group border-b border-slate-50 last:border-0 hover:bg-blue-50 transition-colors cursor-pointer">
                                                    <div 
                                                        onClick={() => handleLocationSelect(result)}
                                                        className="w-full text-left px-4 py-3 flex items-start gap-3"
                                                    >
                                                        <div className="mt-1 p-1.5 bg-white border border-slate-200 rounded-full text-slate-500 group-hover:text-blue-600 group-hover:border-blue-200 transition-colors">
                                                            <MapPin size={14} />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-slate-800 truncate pr-2">{result.display_name.split(',')[0]}</p>
                                                            <p className="text-xs text-slate-500 truncate">{result.display_name.split(',').slice(1).join(',')}</p>
                                                            {result.type && <span className="inline-block mt-1 px-1.5 py-0.5 bg-slate-100 text-slate-500 text-[9px] rounded uppercase font-bold tracking-wider">{result.type}</span>}
                                                        </div>
                                                        <div className="text-[10px] text-slate-400 font-mono text-right shrink-0">
                                                            <div>{parseFloat(result.lat).toFixed(2)}</div>
                                                            <div>{parseFloat(result.lon).toFixed(2)}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Map Controls (Right Side) */}
                                <div className="pointer-events-auto flex items-center gap-2 self-start">
                                    <div className="bg-white/90 backdrop-blur-md p-1 rounded-xl shadow-lg border border-slate-200 flex gap-1">
                                        <button 
                                            onClick={() => setMapViewMode('satellite')} 
                                            className={`p-2 rounded-lg transition-colors ${mapViewMode === 'satellite' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                                            title="Satellite View"
                                        >
                                            <Satellite size={18} />
                                        </button>
                                        <button 
                                            onClick={() => setMapViewMode('terrain')} 
                                            className={`p-2 rounded-lg transition-colors ${mapViewMode === 'terrain' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                                            title="Terrain View"
                                        >
                                            <MapIcon size={18} />
                                        </button>
                                        <button 
                                            onClick={() => setMapViewMode('street')} 
                                            className={`p-2 rounded-lg transition-colors ${mapViewMode === 'street' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                                            title="Street View"
                                        >
                                            <Globe size={18} />
                                        </button>
                                    </div>
                                    <button 
                                        onClick={handleGeolocation} 
                                        className="p-2.5 bg-white/90 backdrop-blur-md text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl shadow-lg border border-slate-200 transition-all"
                                        title="Find My Location"
                                    >
                                        <Crosshair size={18} />
                                    </button>
                                </div>
                             </div>
                             
                             {/* Field Polygon Visualization */}
                             {!drawMode && selectedField.geometry && (
                                <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                                    <path 
                                        d={selectedField.geometry} 
                                        fill={mapViewMode === 'satellite' ? "rgba(16, 185, 129, 0.2)" : "rgba(37, 99, 235, 0.2)"}
                                        stroke={mapViewMode === 'satellite' ? "#10b981" : "#2563eb"}
                                        strokeWidth="1.5" 
                                        vectorEffect="non-scaling-stroke" 
                                        className="drop-shadow-lg transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]"
                                    />
                                </svg>
                             )}

                             {/* Soil Zone Visualization (AI Analysis) */}
                             {!drawMode && selectedField.analysis?.soilZones?.map((zone, idx) => (
                                <div
                                    key={idx}
                                    className="absolute rounded-full border-2 opacity-60 flex items-center justify-center group/zone transition-transform hover:scale-110 z-10"
                                    style={{
                                        left: `${zone.x}%`,
                                        top: `${zone.y}%`,
                                        width: `${zone.r * 2}%`,
                                        height: `${zone.r * 2}%`, // Assumes roughly square map aspect for circular zones
                                        transform: 'translate(-50%, -50%)',
                                        borderColor: zone.color,
                                        backgroundColor: zone.color + '40', // Add transparency
                                    }}
                                >
                                    <div className="hidden group-hover/zone:block absolute bottom-full mb-1 bg-black/80 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-50 pointer-events-none">
                                        <span className="font-bold">{zone.name}</span>: {zone.description}
                                    </div>
                                </div>
                             ))}
                             
                             {/* Empty State / Drawing Instructions */}
                             {!drawMode && !selectedField.geometry && (
                                 <div className={`absolute inset-0 flex flex-col items-center justify-center z-0 pointer-events-none ${mapViewMode === 'street' ? 'text-slate-400' : 'text-slate-500'}`}>
                                     <PenTool size={48} className="mb-2 opacity-50" />
                                     <p className="text-sm font-medium">No boundary defined</p>
                                     <p className="text-xs opacity-70">Use Search to locate or Draw tool to map</p>
                                 </div>
                             )}

                             {/* Action Buttons (Right) */}
                             <div className="absolute top-20 right-4 z-20 flex flex-col gap-2">
                                 {isEditing ? (
                                     <>
                                        <button onClick={handleCancelEdit} className="w-10 h-10 flex items-center justify-center bg-slate-700/80 hover:bg-slate-700 rounded-lg text-white transition-colors text-xs font-bold backdrop-blur-sm shadow-md border border-slate-600" title="Cancel"><X size={18} /></button>
                                        <button onClick={handleSaveEdit} className="w-10 h-10 flex items-center justify-center bg-emerald-600/90 hover:bg-emerald-500 rounded-lg text-white transition-colors text-xs font-bold backdrop-blur-sm shadow-lg border border-emerald-500" title="Save"><Check size={18} /></button>
                                     </>
                                 ) : drawMode ? (
                                     <button onClick={() => setDrawMode(false)} className="w-10 h-10 flex items-center justify-center bg-red-500/80 hover:bg-red-600 rounded-lg text-white transition-colors shadow-md backdrop-blur-sm"><X size={18} /></button>
                                 ) : (
                                     <>
                                         <button onClick={handleToggleArchive} className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-colors shadow-sm" title={selectedField.archived ? "Unarchive" : "Archive"}>{selectedField.archived ? <RotateCcw size={18} /> : <Archive size={18} />}</button>
                                         <button onClick={() => startDrawing('polygon')} className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-colors shadow-sm group relative" title="Draw Polygon">
                                            <Hexagon size={18} />
                                         </button>
                                         <button onClick={() => startDrawing('circle')} className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-colors shadow-sm group relative" title="Draw Circle">
                                            <Circle size={18} />
                                         </button>
                                         <button onClick={handleEditClick} className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-lg text-white transition-colors shadow-sm" title="Edit Field"><Edit size={18} /></button>
                                         <button onClick={() => { setShowChat(!showChat); if (!showChat) setTimeout(() => chatRef.current?.scrollIntoView({ behavior: 'smooth' }), 100); }} className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors backdrop-blur-md border border-white/20 shadow-sm ${showChat ? 'bg-emerald-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}><MessageSquare size={18} /></button>
                                     </>
                                 )}
                            </div>
                            
                            {/* Drawing Interface */}
                            {drawMode && (
                                <div className={`absolute inset-0 z-10 bg-black/60 cursor-crosshair`} onClick={handleDrawClick} onMouseMove={handleDrawMove}>
                                    <svg className="w-full h-full pointer-events-none">
                                         {drawTool === 'circle' && drawPoints.length > 0 && (
                                            <>
                                                <line x1={drawPoints[0].x} y1={drawPoints[0].y} x2={cursorPos.x} y2={cursorPos.y} stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" />
                                                <circle cx={drawPoints[0].x} cy={drawPoints[0].y} r={Math.sqrt(Math.pow(cursorPos.x - drawPoints[0].x, 2) + Math.pow(cursorPos.y - drawPoints[0].y, 2))} fill="rgba(16, 185, 129, 0.2)" stroke="#10b981" strokeWidth="2" />
                                                <circle cx={drawPoints[0].x} cy={drawPoints[0].y} r={4} fill="white" />
                                            </>
                                         )}
                                         {drawTool === 'polygon' && (
                                            <>
                                                {drawPoints.length > 0 && <polyline points={drawPoints.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#10b981" strokeWidth="2" />}
                                                {drawPoints.length > 0 && <circle cx={drawPoints[0].x} cy={drawPoints[0].y} r={6} fill="#ffffff" stroke="#10b981" strokeWidth={2} className="animate-pulse" />}
                                                {!drawPaused && drawPoints.length > 0 && <line x1={drawPoints[drawPoints.length-1].x} y1={drawPoints[drawPoints.length-1].y} x2={cursorPos.x} y2={cursorPos.y} stroke="#10b981" strokeWidth="1" strokeDasharray="4 4" />}
                                                {drawPoints.map((p, i) => (<circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 6 : 3} fill={i === 0 ? "#ffffff" : "#10b981"} stroke={i === 0 ? "#10b981" : "none"} strokeWidth={i === 0 ? 2 : 0} />))}
                                            </>
                                         )}
                                    </svg>
                                </div>
                            )}

                             {!drawMode && selectedField.centroid && (
                                <div className="absolute z-10 w-8 h-8 -ml-4 -mt-4 text-white drop-shadow-md pointer-events-none flex flex-col items-center transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ left: `${selectedField.centroid.x}%`, top: `${selectedField.centroid.y}%`, transform: 'translate(-50%, -50%)' }}>
                                    <Target size={24} className="text-red-500 fill-white/20" />
                                    <span className="bg-black/70 text-[8px] px-1 rounded mt-1 whitespace-nowrap">{selectedField.areaHa} ha</span>
                                </div>
                             )}
                            
                             <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none"><Map size={200} /></div>
                        </div>

                        {/* Stats Panel */}
                        <div className="grid grid-cols-3 gap-4">
                            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"><div className="flex items-center gap-2 text-slate-500 text-xs mb-2"><Droplets size={14} className="text-blue-500" /> Moisture (Avg)</div><span className="text-xl font-bold text-slate-800">{selectedField.sensorData.moisture.length > 0 ? (selectedField.sensorData.moisture.reduce((a,b)=>a+b,0) / selectedField.sensorData.moisture.length).toFixed(1) + "%" : "N/A"}</span></div>
                            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"><div className="flex items-center gap-2 text-slate-500 text-xs mb-2"><Thermometer size={14} className="text-red-500" /> Temp (Avg)</div><span className="text-xl font-bold text-slate-800">{selectedField.sensorData.temp.length > 0 ? (selectedField.sensorData.temp.reduce((a,b)=>a+b,0) / selectedField.sensorData.temp.length).toFixed(1) + "°C" : "N/A"}</span></div>
                            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"><div className="flex items-center gap-2 text-slate-500 text-xs mb-2"><Activity size={14} className="text-green-500" /> NDVI (Latest)</div><span className="text-xl font-bold text-slate-800">{selectedField.sensorData.ndvi.length > 0 ? selectedField.sensorData.ndvi[selectedField.sensorData.ndvi.length-1] : "N/A"}</span></div>
                        </div>

                        {/* Metadata Panel */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                             <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
                                <div className="p-2 bg-slate-50 rounded-lg text-slate-500">
                                    <Calendar size={16} />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">Date Created</p>
                                    <p className="text-sm font-semibold text-slate-700">{selectedField.created || 'Unknown'}</p>
                                </div>
                             </div>
                             <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
                                <div className="p-2 bg-slate-50 rounded-lg text-slate-500">
                                    <Clock size={16} />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">Last Modified</p>
                                    <p className="text-sm font-semibold text-slate-700">{selectedField.lastModified || 'Unknown'}</p>
                                </div>
                             </div>
                             <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
                                <div className="p-2 bg-slate-50 rounded-lg text-slate-500">
                                    <User size={16} />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">Owner</p>
                                    <p className="text-sm font-semibold text-slate-700">{selectedField.owner || 'System'}</p>
                                </div>
                             </div>
                        </div>

                        {/* Experimental Factors & Edit Form */}
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mt-2">
                            <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                                <FlaskConical size={16} className="text-emerald-500" />
                                Experimental Soil & Straw Factors
                                {isEditing && <span className="text-xs font-normal text-slate-400 ml-auto flex items-center gap-1"><Edit size={10}/> Editing Mode Active</span>}
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {Object.entries(EXP_OPTIONS).map(([key, options]) => {
                                    const fieldKey = key as keyof FieldFeature;
                                    const val = (isEditing ? editForm[fieldKey] : selectedField[fieldKey]) as string || options[1]; // Default to 2nd option usually 'Optimal'/'Standard'
                                    
                                    return (
                                        <div key={key}>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                                                {key.replace(/([A-Z])/g, ' $1').trim()}
                                            </label>
                                            {isEditing ? (
                                                <select
                                                    value={val}
                                                    onChange={(e) => handleInputChange(fieldKey, e.target.value)}
                                                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                                >
                                                    {options.map((opt) => (
                                                        <option key={opt} value={opt}>{opt}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <div className="p-2 bg-slate-50 rounded-lg text-xs text-slate-700 border border-slate-100 font-medium truncate" title={val}>
                                                    {val}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div ref={analysisRef} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                                <h3 className="font-bold text-slate-800 flex items-center gap-2"><Sparkles size={16} className="text-purple-500" /> AI Crop Scouting & Agronomic Analysis</h3>
                                <div className="flex gap-2">
                                    <button onClick={handleRunScenario} className="px-4 py-1.5 bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold rounded-lg hover:bg-slate-200 flex items-center gap-2"><FlaskConical size={12}/> Run Scenario</button>
                                </div>
                            </div>
                            <div className="p-6 min-h-[100px]">{isAnalyzing ? (<div className="flex flex-col items-center justify-center py-8 text-slate-400"><Loader2 size={32} className="animate-spin text-purple-500 mb-2" /><p className="text-sm">Processing Satellite & Sensor Data...</p></div>) : selectedField.analysis ? (<div><h4 className="font-bold text-lg text-purple-900 mb-2">{selectedField.analysis.title}</h4><div className="prose prose-sm max-w-none text-slate-600"><ReactMarkdown>{selectedField.analysis.content}</ReactMarkdown></div></div>) : (<div className="text-center py-8 text-slate-400 text-sm">Click "Start AI Field Analysis" on the map card to generate real-time insights.</div>)}</div>
                        </div>

                        {showChat && (<div ref={chatRef}><FieldMapperChat field={selectedField} weather={weather} user={user} onClose={() => setShowChat(false)} /></div>)}
                    </>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50"><Map size={48} className="mb-4 text-slate-300" /><p>Select a field to view details</p></div>
                )}
            </div>
        </div>
    );
};
