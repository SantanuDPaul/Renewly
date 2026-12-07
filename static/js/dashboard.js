const categoryData = JSON.parse(
        document.getElementById("category-data").textContent
    );

    const categoryCurrency = document.getElementById("category-currency");
    const categoryCanvas = document.getElementById("categoryChart");

    let categoryChart = null;

    const chartColors = [
        "#8b5cf6",
        "#3b82f6",
        "#10b981",
        "#f59e0b",
        "#ec4899",
        "#06b6d4",
        "#ef4444",
        "#6366f1"
    ];

    function renderCategoryChart() {

        if (!categoryCanvas || !window.Chart) return;

        const currency = categoryCurrency.value;
        const categories = categoryData[currency] || {};

        const labels = Object.keys(categories);
        const values = Object.values(categories).map(Number);

        const isDark = document.documentElement
            .classList.contains("dark");

        if (categoryChart) {
            categoryChart.destroy();
        }

        categoryChart = new Chart(categoryCanvas, {
            type: "doughnut",

            data: {
                labels: labels,
                datasets: [{
                    data: values,
                    backgroundColor: labels.map(
                        (_, index) => chartColors[index % chartColors.length]
                    ),
                    borderWidth: 0,
                    hoverOffset: 6
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "72%",

                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: isDark ? "#cbd5e1" : "#475569",
                            usePointStyle: true,
                            padding: 18,
                            font: {
                                family: "Inter",
                                size: 12
                            }
                        }
                    },

                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return `${context.label}: ${currency} ${context.parsed.toFixed(2)}`;
                            }
                        }
                    }
                }
            }
        });
    }

    categoryCurrency.addEventListener(
        "change", renderCategoryChart
    );

    const chartThemeObserver = new MutationObserver(() => {
        renderCategoryChart();
    });

    chartThemeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"]
    });

    renderCategoryChart();
    const forecastData = JSON.parse(
        document.getElementById("forecast-data").textContent
    );

    const forecastCurrency = document.getElementById("forecast-currency");
    const forecastPeriod = document.getElementById("forecast-period");
    const forecastCanvas = document.getElementById("forecastChart");

    let forecastChart = null;

    function renderForecastChart() {

        if (!forecastCanvas || !window.Chart) return;

        const currency = forecastCurrency.value;
        const months = Number(forecastPeriod.value);

        const monthlyCost = Number(
            forecastData[currency]?.monthly || 0
        );

        const labels = [];
        const values = [];

        for (let i = 1; i <= months; i++) {
            labels.push(`Month ${i}`);
            values.push(Number((monthlyCost * i).toFixed(2)));
        }

        const isDark = document.documentElement
            .classList.contains("dark");

        const textColor = isDark ? "#94a3b8" : "#64748b";
        const gridColor = isDark ? "#1e293b" : "#e2e8f0";

        if (forecastChart) {
            forecastChart.destroy();
        }

        forecastChart = new Chart(forecastCanvas, {

            type: "line",

            data: {
                labels: labels,
                datasets: [{
                    label: "Estimated spending",
                    data: values,
                    borderColor: "#8b5cf6",
                    backgroundColor: "rgba(139, 92, 246, 0.12)",
                    borderWidth: 3,
                    fill: true,
                    tension: 0,
                    pointRadius: 3,
                    pointHoverRadius: 6,
                    pointBackgroundColor: "#8b5cf6"
                }]
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,

                plugins: {
                    legend: {
                        display: false
                    },

                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return `${currency} ${context.parsed.y.toFixed(2)}`;
                            }
                        }
                    }
                },

                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            color: textColor,
                            font: {
                                family: "Inter"
                            }
                        }
                    },

                    y: {
                        beginAtZero: true,
                        grid: {
                            color: gridColor
                        },
                        ticks: {
                            color: textColor,
                            callback: function (value) {
                                return currency + " " + value;
                            }
                        }
                    }
                }
            }
        });
    }

    forecastCurrency.addEventListener(
        "change", renderForecastChart
    );

    forecastPeriod.addEventListener(
        "change", renderForecastChart
    );

    const forecastThemeObserver = new MutationObserver(() => {
        renderForecastChart();
    });

    forecastThemeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"]
    });

    renderForecastChart();