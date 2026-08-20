# Dashboard Database & Pages Documentation

## Overview
This document explains the new JSON database structure and the separate dashboard pages that have been implemented for Apna Kisan Connect.

## Database Structure

### Location
```
src/data/dashboardDatabase.json
```

### JSON Schema Overview

The database contains the following main sections:

#### 1. **Weather Data** (`weather`)
Complete weather information including:
- **Current**: Real-time weather conditions (temperature, humidity, wind, pressure, UV index, visibility)
- **Forecast**: 7-day weather forecast with daily details
- **Alerts**: Active weather alerts for farmers

```json
{
  "weather": {
    "current": { ... },
    "forecast": [ ... ],
    "alerts": [ ... ]
  }
}
```

#### 2. **Market Prices** (`marketPrices`)
Comprehensive crop pricing data:
- Crop name and current price
- Price trends (up/down/neutral)
- Previous price and high/low ranges
- Market location and grade
- Demand levels

```json
{
  "marketPrices": [
    {
      "id": 1,
      "crop": "Rice (Basmati)",
      "price": "₹3,850",
      "trend": "up",
      ...
    }
  ]
}
```

#### 3. **Buyers** (`buyers`)
Verified buyer information:
- Buyer name, location, rating
- Crop specialty and current offers
- Minimum quantity requirements
- Payment methods and verification status
- Years in business

#### 4. **Crop Monitoring** (`cropMonitoring`)
Real-time crop status tracking:
- Crop name, stage, and health status
- Growth progress percentage
- Area under cultivation
- Expected harvest date and yield
- Pest risk assessment
- Water requirements

#### 5. **Irrigation Tips** (`irrigationTips`)
Water management recommendations:
- Irrigation tips with priority levels
- Water savings potential
- Frequency recommendations
- Implementation details

#### 6. **Farm Records** (`farmRecords`)
Financial and production records:
- Crop-wise details
- Input costs breakdown (seeds, fertilizers, pesticides, labor, irrigation)
- Yield and income information
- Profit calculations
- Profit per acre metrics

#### 7. **Schemes** (`schemes`)
Government schemes information:
- Central and State schemes
- Benefits and eligibility criteria
- Required documents
- Application links
- Disbursement details and frequency

#### 8. **Crop Recommendations** (`cropRecommendations`)
Seasonal crop recommendations:
- Optimal sowing and harvest months
- Water requirements
- Expected yields
- Profit levels
- Market demand

#### 9. **Warnings** (`warnings`)
Pest alerts and warnings:
- Pest/disease identification
- Severity levels
- Affected crops
- Treatment recommendations
- Preventive measures

#### 10. **Loans & Insurance** (`loansAndInsurance`)
Financial products:
- **Loan Options**: Interest rates, tenure, amount, processing fees
- **Insurance Plans**: Coverage types, premiums, claim processing

#### 11. **Decision Support** (`decisionSupport`)
AI-powered insights:
- **Profit Analysis**: Profit by crop with trends
- **Recommendations**: Smart suggestions for farmers

## New Dashboard Pages

### 1. **WeatherPage** (`/dashboard/weather`)
**File**: `src/pages/WeatherPage.tsx`

**Features**:
- Current weather display
- Detailed weather metrics (temp, humidity, wind, pressure, UV index)
- 7-day weather forecast with hourly details
- Active weather alerts
- Agricultural recommendations based on weather

**Data Source**: `weather` from database

---

### 2. **MarketPricesPage** (`/dashboard/market-prices`)
**File**: `src/pages/MarketPricesPage.tsx`

**Features**:
- Quick market price summary
- Detailed price analysis for each crop
- Price trends and changes
- High/low price ranges
- Demand level indicators
- Market tips and recommendations

**Data Source**: `marketPrices` from database

---

### 3. **BuyerConnectionPage** (`/dashboard/buyers`)
**File**: `src/pages/BuyerConnectionPage.tsx`

**Features**:
- Browse verified buyers
- Star ratings and reviews
- Current buy offers
- Buyer specialties and payment methods
- Contact options (call/message)
- Tips for successful transactions

**Data Source**: `buyers` from database

---

### 4. **CropMonitoringPage** (`/dashboard/crop-monitoring`)
**File**: `src/pages/CropMonitoringPage.tsx`

**Features**:
- Real-time crop status display
- Growth progress tracking with visual progress bars
- Crop health indicators (Good/Alert/Critical)
- Stage information
- Days to harvest and expected yield
- Pest risk assessment
- Monitoring best practices

**Data Source**: `cropMonitoring` from database

---

### 5. **IrrigationPage** (`/dashboard/irrigation`)
**File**: `src/pages/IrrigationPage.tsx`

**Features**:
- Irrigation recommendations
- Water conservation tips
- Soil moisture monitoring
- Optimal irrigation timing
- Recommended irrigation schedule
- Water savings calculations

**Data Source**: `irrigationTips` from database

---

### 6. **FarmRecordsPage** (`/dashboard/farm-records`)
**File**: `src/pages/FarmRecordsPage.tsx`

**Features**:
- Farm financial summary (total area, income, profit)
- Detailed records by crop
- Input cost breakdown
- Profit analysis charts
- Profit distribution pie chart
- Financial management tips
- Cost efficiency metrics

**Data Source**: `farmRecords` from database

---

### 7. **SchemesPage** (`/dashboard/schemes`)
**File**: `src/pages/SchemesPage.tsx`

**Features**:
- Browse all government schemes
- Central and State scheme differentiation
- Eligibility details
- Required documents list
- Benefits and disbursement information
- Step-by-step application guide
- Application tips for success

**Data Source**: `schemes` from database

---

### 8. **LoansInsurancePage** (`/dashboard/loans-insurance`)
**File**: `src/pages/LoansInsurancePage.tsx`

**Features**:
- Compare loan options side-by-side
- Insurance plan details
- Interest rates and tenure comparison
- Eligibility requirements
- Insurance claim process explanation
- Comparison tables
- Application guidance

**Data Source**: `loansAndInsurance` from database

---

### 9. **DecisionSupportPage** (`/dashboard/decision-support`)
**File**: `src/pages/DecisionSupportPage.tsx`

**Features**:
- Profit margin analysis charts
- AI-powered recommendations
- Seasonal crop recommendations
- Farm decision framework
- Performance metrics tracking
- Risk assessment
- Financial planning tools

**Data Source**: `decisionSupport`, `cropRecommendations` from database

---

## Routes Configuration

All routes are configured in `src/App.tsx`:

```typescript
<Route path="/dashboard/weather" element={<WeatherPage />} />
<Route path="/dashboard/market-prices" element={<MarketPricesPage />} />
<Route path="/dashboard/buyers" element={<BuyerConnectionPage />} />
<Route path="/dashboard/crop-monitoring" element={<CropMonitoringPage />} />
<Route path="/dashboard/irrigation" element={<IrrigationPage />} />
<Route path="/dashboard/farm-records" element={<FarmRecordsPage />} />
<Route path="/dashboard/schemes" element={<SchemesPage />} />
<Route path="/dashboard/loans-insurance" element={<LoansInsurancePage />} />
<Route path="/dashboard/decision-support" element={<DecisionSupportPage />} />
```

## How to Import and Use Data

### In Components
```typescript
import dbData from "@/data/dashboardDatabase.json";

// Access specific sections
const weather = dbData.weather;
const prices = dbData.marketPrices;
const buyers = dbData.buyers;
// ... etc
```

### Data Availability
- All component pages use the same database file
- Dashboard widgets use subsections of the database
- Dashboard page displays all widgets together
- Individual pages display detailed information with charts and analysis

## Database Update Strategy

### For Development
1. Edit `src/data/dashboardDatabase.json` directly
2. Changes are automatically reflected in all pages
3. No need to rebuild (hot reload)

### For Production
- Replace with API calls to backend
- Update imports to use API client
- Consider caching strategy for performance
- Add error handling for API failures

## Adding New Data

To add new sections to the database:

1. Add new object to `dashboardDatabase.json`
2. Create corresponding TypeScript interface
3. Create new page component
4. Add route in `App.tsx`
5. Import new data in page component

Example:
```json
{
  "newSection": [
    {
      "id": 1,
      "name": "Example",
      "value": "data"
    }
  ]
}
```

## Future Enhancements

1. **API Integration**: Replace JSON with REST/GraphQL APIs
2. **Real-time Updates**: WebSocket integration for live data
3. **Personalization**: User-specific data filtering
4. **Export Feature**: Download records as PDF/CSV
5. **Notifications**: Push alerts for important events
6. **Historical Data**: Trend analysis over time
7. **Offline Support**: IndexedDB for offline access

## Troubleshooting

### Data Not Loading
- Check JSON file path: `src/data/dashboardDatabase.json`
- Verify import statement: `import dbData from "@/data/dashboardDatabase.json"`
- Check browser console for errors

### TypeScript Errors
- Ensure JSON has valid structure
- Create interfaces for new data types
- Use proper type annotations in imports

### Performance Issues
- Consider lazy loading for large datasets
- Implement pagination for lists
- Use React.memo for expensive components

## File Locations Summary

| File | Purpose |
|------|---------|
| `src/data/dashboardDatabase.json` | Main database with all dashboard data |
| `src/pages/WeatherPage.tsx` | Weather details page |
| `src/pages/MarketPricesPage.tsx` | Market prices details page |
| `src/pages/BuyerConnectionPage.tsx` | Buyer listings page |
| `src/pages/CropMonitoringPage.tsx` | Crop monitoring details page |
| `src/pages/IrrigationPage.tsx` | Irrigation management page |
| `src/pages/FarmRecordsPage.tsx` | Farm financial records page |
| `src/pages/SchemesPage.tsx` | Government schemes page |
| `src/pages/LoansInsurancePage.tsx` | Loans and insurance page |
| `src/pages/DecisionSupportPage.tsx` | Decision support insights page |
| `src/App.tsx` | Route configuration |

---

## Summary

The new database structure provides a centralized, organized way to manage all dashboard data. Each dashboard section now has a dedicated page with detailed information, charts, and recommendations. The modular design makes it easy to:

- Add new data sections
- Update existing data
- Create new pages
- Integrate with APIs in the future
- Maintain consistency across the application
