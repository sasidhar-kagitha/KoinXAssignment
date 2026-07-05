import './home.css';

import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Box,
} from "@mui/material";

import HarvestingCard from '../HarvestingCard/harvestingCard';
import HoldingsTable from '../HoldingsTable/holdingsTable';

import { capitalGainApi ,holdingApi} from "../../api/apis.js";
import { useEffect, useState } from "react";

import CircularProgress from "@mui/material/CircularProgress";

const formatCurrencyNoDecimals = (amount) => {
    const isNegative = amount < 0;
    const absVal = Math.abs(amount);
    const formatted = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(absVal);
    const cleanFormatted = formatted.replace(/\s+/g, "");
    return isNegative ? `-${cleanFormatted}` : cleanFormatted;
};

const Home = () => {

    const [preCapitalGainData, setPreCapitalGainData] = useState(null);
    const [holdingData, setHoldingData] = useState([]);
    const [selectedIndices, setSelectedIndices] = useState([1]); // Default select index 1 (Ethereum) to match mockup
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCapitalGain = async () => {
            try {
                const response = await capitalGainApi();
                setPreCapitalGainData(response);

                const response1 = await holdingApi();
                setHoldingData(response1); 

            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchCapitalGain();
    }, []);

    const notes = [
        {
            title: "Price Source Disclaimer",
            description:
                "Please note that the current price of your coins may differ from the prices listed on specific exchanges. This is because we use CoinGecko as our default price source.",
        },
        {
            title: "Country-specific Availability",
            description:
                "Tax loss harvesting may not be supported in all countries. Please consult your local tax advisor.",
        },
        {
            title: "Utilization of Losses",
            description:
                "Harvested losses can offset capital gains. If you have no taxable gains, these losses may have limited usability.",
        },
    ];

    const handleToggleSelect = (index) => {
        setSelectedIndices(prev => 
            prev.includes(index) 
                ? prev.filter(i => i !== index) 
                : [...prev, index]
        );
    };

    const handleToggleSelectAll = (isChecked) => {
        if (isChecked) {
            setSelectedIndices(holdingData.map((_, idx) => idx));
        } else {
            setSelectedIndices([]);
        }
    };

    // Calculate dynamic "After Harvesting" data and savings
    let afterCapitalGainData = null;
    let gainsSavings = 0;
    let maxGainsSavings = 0;

    if (preCapitalGainData && holdingData.length > 0) {
        const stcg = { ...preCapitalGainData.capitalGains.stcg };
        const ltcg = { ...preCapitalGainData.capitalGains.ltcg };

        selectedIndices.forEach((index) => {
            const holding = holdingData[index];
            if (holding) {
                // Short term
                const stGain = holding.stcg.gain;
                if (stGain > 0) {
                    stcg.profits += stGain;
                } else if (stGain < 0) {
                    stcg.losses += Math.abs(stGain);
                }

                // Long term
                const ltGain = holding.ltcg.gain;
                if (ltGain > 0) {
                    ltcg.profits += ltGain;
                } else if (ltGain < 0) {
                    ltcg.losses += Math.abs(ltGain);
                }
            }
        });

        afterCapitalGainData = {
            capitalGains: {
                stcg,
                ltcg
            }
        };

        // Pre-harvesting realised capital gains
        const preSTCGNet = preCapitalGainData.capitalGains.stcg.profits - preCapitalGainData.capitalGains.stcg.losses;
        const preLTCGNet = preCapitalGainData.capitalGains.ltcg.profits - preCapitalGainData.capitalGains.ltcg.losses;
        const preRealisedGains = preSTCGNet + preLTCGNet;

        // Post-harvesting realised capital gains
        const postSTCGNet = stcg.profits - stcg.losses;
        const postLTCGNet = ltcg.profits - ltcg.losses;
        const postRealisedGains = postSTCGNet + postLTCGNet;

        // Savings = drop in realised gains
        gainsSavings = preRealisedGains - postRealisedGains;

        // Calculate Max Possible Savings (for helper banner tip)
        const lossIndices = holdingData
            .map((h, i) => ({ h, i }))
            .filter(({ h }) => h.stcg.gain < 0 || h.ltcg.gain < 0)
            .map(({ i }) => i);

        const maxStcg = { ...preCapitalGainData.capitalGains.stcg };
        const maxLtcg = { ...preCapitalGainData.capitalGains.ltcg };

        lossIndices.forEach((index) => {
            const holding = holdingData[index];
            if (holding) {
                if (holding.stcg.gain < 0) maxStcg.losses += Math.abs(holding.stcg.gain);
                if (holding.ltcg.gain < 0) maxLtcg.losses += Math.abs(holding.ltcg.gain);
            }
        });

        const maxSTCGNet = maxStcg.profits - maxStcg.losses;
        const maxLTCGNet = maxLtcg.profits - maxLtcg.losses;
        const maxRealisedGains = maxSTCGNet + maxLTCGNet;
        
        maxGainsSavings = preRealisedGains - maxRealisedGains;
    }

    return (
        <div className="home-bg-container">
            <div className="heading-container">
                <span className="main-heading">Tax Harvesting</span>
                <div className='box'>
                    <span className="box-content">How its works?</span>
                    <ul className="box-hover">
                        <li className='list-item'>See your captail gains for FY 2024-25 in the left card</li>
                        <li className='list-item'>Check boxes for assets you plan on selling to reduce your tax liability</li>
                    </ul>
                </div>
            </div>
            
            <div className="important-section-container">
                <Accordion
                    sx={{
                        backgroundColor: "#1a1d2e",
                        color: "#fff",
                        border: "1px solid #2563eb",
                    }}
                >
                    <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: "#fff" }} />}>
                        <Box className="display-container">
                            <InfoOutlinedIcon color="primary" />
                            <Typography fontWeight={600}>
                                Important Notes And Disclaimers
                            </Typography>
                        </Box>
                    </AccordionSummary>

                    <AccordionDetails>
                        <ul style={{ margin: 0, paddingLeft: "20px" }}>
                            {notes.map((item, index) => (
                                <li key={index} style={{ marginBottom: "12px" }}>
                                    <Typography component="span" fontWeight={600}>
                                        {item.title}:{" "}
                                    </Typography>
                                    <Typography component="span">
                                        {item.description}
                                    </Typography>
                                </li>
                            ))}
                        </ul>
                    </AccordionDetails>
                </Accordion>
            </div>
            
            {loading ? (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        height: "100vh",
                        marginTop: "2rem",
                    }}
                >
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    <div className="harvesting-cards-container">
                        <HarvestingCard title="Pre Harvesting" data={preCapitalGainData.capitalGains} />
                        <HarvestingCard title="After Harvesting" bgColor={true} data={afterCapitalGainData.capitalGains} />
                    </div>
                    
                    <div className="holding-table-bg-container">
                        {gainsSavings > 0 && (
                            <div className="tax-savings-banner">
                                🎉 You're going to save <strong>{formatCurrencyNoDecimals(gainsSavings)}</strong>
                            </div>
                        )}
                        {gainsSavings <= 0 && maxGainsSavings > 0 && (
                            <div className="tax-savings-banner banner-info">
                                💡 You can save up to <strong>{formatCurrencyNoDecimals(maxGainsSavings)}</strong> by harvesting your losses. Select assets below.
                            </div>
                        )}
                        <HoldingsTable 
                            holdings={holdingData}
                            selectedIndices={selectedIndices}
                            onToggleSelect={handleToggleSelect}
                            onToggleSelectAll={handleToggleSelectAll}
                        />
                    </div>
                </>
            )}
        </div>
    );
}

export default Home;