
document.addEventListener("DOMContentLoaded", () => {
    // Mobile Navigation Menu
const mobileMenuButton = document.getElementById("mobile-menu-btn");
const sidebar = document.querySelector(".sidebar");

if (mobileMenuButton && sidebar) {
    mobileMenuButton.addEventListener("click", () => {
        sidebar.classList.toggle("mobile-sidebar-open");
    });

    document.querySelectorAll(".nav-link[data-section]").forEach(link => {
        link.addEventListener("click", () => {
            sidebar.classList.remove("mobile-sidebar-open");
        });
    });
}

    // ==========================================
    // 1. DASHBOARD NAVIGATION
    // ==========================================

    const navLinks = document.querySelectorAll(".nav-link[data-section]");
    const sectionLinks = document.querySelectorAll("[data-section]");
    const pages = document.querySelectorAll(".page-content");

    function showSection(sectionName) {
        const targetPage = document.getElementById(sectionName);

        if (!targetPage || !targetPage.classList.contains("page-content")) {
            return;
        }

        pages.forEach(page => page.classList.add("hidden"));
        targetPage.classList.remove("hidden");

        navLinks.forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.section === sectionName
            );
        });

        window.scrollTo({ top: 0, behavior: "smooth" });

        if (sectionName === "performance") {
            updatePerformance();
        }
    }

    sectionLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();

            if (link.dataset.section) {
                showSection(link.dataset.section);
            }
        });
    });


    // ==========================================
    // 2. DEMO ACCOUNT DATA
    // ==========================================

    const startingBalance = 10000;
    const DEMO_STORAGE_KEY = "tradenovaDemoAccount";

    let demoBalance = startingBalance;
    let demoProfit = 0;
    let totalTrades = 0;

    const runningBots = new Set();
    const tradeRecords = [];

    const demoResults = [2, -1.5, 3, -2, 1.5, -1, 2.5, -1.5];

    // Restore saved demo trades.
    try {
        const savedDemo = JSON.parse(
            localStorage.getItem(DEMO_STORAGE_KEY) || "null"
        );

        if (savedDemo && Array.isArray(savedDemo.tradeRecords)) {
            tradeRecords.push(...savedDemo.tradeRecords);

            demoProfit = tradeRecords.reduce(
                (sum, trade) => sum + Number(trade.result || 0),
                0
            );

            totalTrades = tradeRecords.length;
            demoBalance = startingBalance + demoProfit;
        }
    } catch (error) {
        console.warn("Could not restore TradeNova demo data:", error);
    }

    let demoResultIndex = totalTrades;

    function saveDemoData() {
        try {
            localStorage.setItem(
                DEMO_STORAGE_KEY,
                JSON.stringify({
                    tradeRecords,
                    savedAt: new Date().toISOString()
                })
            );
        } catch (error) {
            console.warn("Could not save TradeNova demo data:", error);
        }
    }

    // Reset demo account.
    const resetDemoButton = document.getElementById("reset-demo-btn");

    if (resetDemoButton) {
        resetDemoButton.addEventListener("click", function () {

            const confirmed = confirm(
                "Are you sure you want to reset your demo account? " +
                "All demo trades and statistics will be deleted."
            );

            if (!confirmed) return;

            tradeRecords.length = 0;
            demoBalance = startingBalance;
            demoProfit = 0;
            totalTrades = 0;
            demoResultIndex = 0;

            localStorage.removeItem(DEMO_STORAGE_KEY);

            location.reload();
        });
    }

    const balanceDisplay = document.getElementById("balance");
    const profitDisplay = document.getElementById("profit");
    const tradesDisplay = document.getElementById("total-trades");
    const activeBotsDisplay = document.getElementById("active-bots");
    const tradeTable = document.getElementById("trade-table");

    const money = amount => "$" + Number(amount).toFixed(2);


    // ==========================================
    // 3. PERFORMANCE ANALYTICS
    // ==========================================

    function updatePerformance() {

        const total = tradeRecords.length;

        const wins = tradeRecords.filter(
            trade => trade.result > 0
        ).length;

        const losses = tradeRecords.filter(
            trade => trade.result < 0
        ).length;

        const winRate = total > 0
            ? (wins / total) * 100
            : 0;

        const netProfit = tradeRecords.reduce(
            (sum, trade) => sum + Number(trade.result || 0),
            0
        );

        const totalElement = document.getElementById("performance-total");
        const winsElement = document.getElementById("performance-wins");
        const lossesElement = document.getElementById("performance-losses");
        const winRateElement = document.getElementById("performance-winrate");
        const profitElement = document.getElementById("performance-profit");
        const table = document.getElementById("bot-performance-table");

        if (totalElement) totalElement.textContent = total;
        if (winsElement) winsElement.textContent = wins;
        if (lossesElement) lossesElement.textContent = losses;

        if (winRateElement) {
            winRateElement.textContent = winRate.toFixed(1) + "%";
        }

        if (profitElement) {
            profitElement.textContent =
                (netProfit < 0 ? "-$" : "$") +
                Math.abs(netProfit).toFixed(2);

            profitElement.style.color =
                netProfit >= 0 ? "#22c98b" : "#ff647c";
        }

        if (!table) return;

        table.innerHTML = "";

        if (total === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="5">No demo trades recorded yet.</td>
                </tr>
            `;
            return;
        }

        const botStats = {};

        tradeRecords.forEach(trade => {

            const name = trade.bot;

            if (!botStats[name]) {
                botStats[name] = {
                    total: 0,
                    wins: 0,
                    losses: 0,
                    profit: 0
                };
            }

            botStats[name].total++;
            botStats[name].profit += Number(trade.result || 0);

            if (trade.result > 0) {
                botStats[name].wins++;
            } else if (trade.result < 0) {
                botStats[name].losses++;
            }
        });

        Object.entries(botStats).forEach(([name, stats]) => {

            const profitClass = stats.profit >= 0
                ? "performance-positive"
                : "performance-negative";

            const row = document.createElement("tr");

            const values = [
                name,
                stats.total,
                stats.wins,
                stats.losses
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const profitCell = document.createElement("td");

            profitCell.className = profitClass;
            profitCell.textContent =
                (stats.profit < 0 ? "-$" : "$") +
                Math.abs(stats.profit).toFixed(2);

            row.appendChild(profitCell);
            table.appendChild(row);
        });
    }


    // ==========================================
    // 4. MAIN DASHBOARD UPDATE
    // ==========================================

    function updateDashboard() {

        if (balanceDisplay) {
            balanceDisplay.textContent = money(demoBalance);
        }

        if (profitDisplay) {
            const sign = demoProfit > 0 ? "+" : "";
            profitDisplay.textContent = sign + money(demoProfit);
        }

        if (tradesDisplay) {
            tradesDisplay.textContent = totalTrades;
        }

        if (activeBotsDisplay) {
            activeBotsDisplay.textContent = runningBots.size;
        }

        const accountBalance = document.getElementById("account-balance");

        if (accountBalance) {
            accountBalance.textContent = money(demoBalance);
        }

        updatePerformance();
    }


    // ==========================================
    // 5. TRADE TABLE
    // ==========================================

    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        return cell;
    }

    function renderTradeTable() {

        if (!tradeTable) return;

        tradeTable.replaceChildren();

        if (tradeRecords.length === 0) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;
            cell.className = "empty-state";
            cell.textContent = "No demo trades yet.";

            row.appendChild(cell);
            tradeTable.appendChild(row);
            return;
        }

        tradeRecords.slice(0, 10).forEach(trade => {

            const row = document.createElement("tr");

            row.appendChild(createCell(trade.bot));
            row.appendChild(createCell(trade.market));
            row.appendChild(createCell(trade.direction));
            row.appendChild(createCell(money(trade.amount)));

            row.appendChild(createCell(
                (trade.result >= 0 ? "+" : "") + money(trade.result)
            ));

            row.appendChild(createCell("DEMO"));

            tradeTable.appendChild(row);
        });
    }


    // ==========================================
    // 6. FULL TRADE HISTORY PAGE
    // ==========================================

    const historyPage = document.getElementById("history");

    if (historyPage) {

        const historyPanel = historyPage.querySelector(".panel");

        if (historyPanel) {

            historyPanel.innerHTML = `
                <div class="panel-header">
                    <div>
                        <h3>Demo Trading Records</h3>
                        <div class="history-summary">

    <div class="history-summary-card">
        <p>Total Trades</p>
        <h2 id="history-total-trades">0</h2>
    </div>

    <div class="history-summary-card">
        <p>Winning Trades</p>
        <h2 id="history-winning-trades">0</h2>
    </div>

    <div class="history-summary-card">
        <p>Losing Trades</p>
        <h2 id="history-losing-trades">0</h2>
    </div>

</div>
                        <p>All trades simulated during this session.</p>
                    </div>

                    <div class="history-actions">
                        <span class="demo-label">SIMULATED DATA</span>

                        <button
                            type="button"
                            id="export-history-btn"
                            class="history-export-btn"
                        >
                            Export CSV
                        </button>
                    </div>
                </div>

                <div class="history-filters">
                    <button class="history-filter active" data-filter="all">
                        All Trades
                    </button>

                    <button class="history-filter" data-filter="wins">
                        Winning Trades
                    </button>

                    <button class="history-filter" data-filter="losses">
                        Losing Trades
                    </button>
                </div>

                <div class="history-search">
                    <input
                        type="text"
                        id="history-search-input"
                        placeholder="Search by bot or market..."
                    >
                </div>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date & Time</th>
                                <th>Bot</th>
                                <th>Market</th>
                                <th>Direction</th>
                                <th>Amount</th>
                                <th>Result</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody id="full-trade-table">
                            <tr>
                                <td colspan="7" class="empty-state">
                                    No demo trades yet.
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            `;
        }
    }

    let currentHistoryFilter = "all";
    let currentHistorySearch = "";

    function renderFullHistory() {

        const fullTable = document.getElementById("full-trade-table");

        if (!fullTable) return;

        fullTable.replaceChildren();
        // Update Trade History Summary
const historyTotal = document.getElementById("history-total-trades");
const historyWins = document.getElementById("history-winning-trades");
const historyLosses = document.getElementById("history-losing-trades");

if (historyTotal) {
    historyTotal.textContent = tradeRecords.length;
}

if (historyWins) {
    historyWins.textContent = tradeRecords.filter(
        trade => Number(trade.result) > 0
    ).length;
}

if (historyLosses) {
    historyLosses.textContent = tradeRecords.filter(
        trade => Number(trade.result) < 0
    ).length;
}

        const filteredTrades = tradeRecords.filter(trade => {

            const matchesFilter =
                currentHistoryFilter === "all" ||
                (currentHistoryFilter === "wins" && trade.result > 0) ||
                (currentHistoryFilter === "losses" && trade.result < 0);

            const searchText = currentHistorySearch.toLowerCase();

            const matchesSearch =
                (trade.bot || "").toLowerCase().includes(searchText) ||
                (trade.market || "").toLowerCase().includes(searchText);

            return matchesFilter && matchesSearch;
        });

        if (filteredTrades.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 7;
            cell.className = "empty-state";

            cell.textContent = tradeRecords.length === 0
                ? "No demo trades yet."
                : "No matching trades found.";

            row.appendChild(cell);
            fullTable.appendChild(row);

            return;
        }

        filteredTrades.forEach(trade => {

            const row = document.createElement("tr");

            row.appendChild(createCell(trade.date || "Date unavailable"));
            row.appendChild(createCell(trade.bot));
            row.appendChild(createCell(trade.market));
            row.appendChild(createCell(trade.direction));
            row.appendChild(createCell(money(trade.amount)));

            const resultCell = createCell(
                (trade.result >= 0 ? "+" : "") + money(trade.result)
            );

            resultCell.className = trade.result >= 0
                ? "profit-positive"
                : "profit-negative";

            row.appendChild(resultCell);
            row.appendChild(createCell("DEMO"));

            fullTable.appendChild(row);
        });
    }


    // ==========================================
    // 7. HISTORY FILTER BUTTONS
    // ==========================================

    document.querySelectorAll(".history-filter").forEach(button => {

        button.addEventListener("click", () => {

            currentHistoryFilter = button.dataset.filter;

            document.querySelectorAll(".history-filter").forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            renderFullHistory();
        });
    });


    // ==========================================
    // 8. HISTORY SEARCH
    // ==========================================

    const historySearchInput = document.getElementById(
        "history-search-input"
    );

    if (historySearchInput) {

        historySearchInput.addEventListener("input", () => {

            currentHistorySearch = historySearchInput.value.trim();

            renderFullHistory();
        });
    }


    // ==========================================
    // 9. EXPORT TRADE HISTORY TO CSV
    // ==========================================

    const exportHistoryButton = document.getElementById(
        "export-history-btn"
    );

    if (exportHistoryButton) {

        exportHistoryButton.addEventListener("click", () => {

            if (tradeRecords.length === 0) {
                alert("There are no demo trades to export yet.");
                return;
            }

            const headers = [
                "Date & Time",
                "Bot",
                "Market",
                "Direction",
                "Amount",
                "Result",
                "Status"
            ];

            const rows = tradeRecords.map(trade => [
                trade.date || "Date unavailable",
                trade.bot || "",
                trade.market || "",
                trade.direction || "",
                Number(trade.amount || 0).toFixed(2),
                Number(trade.result || 0).toFixed(2),
                trade.status || "DEMO"
            ]);

            function escapeCSV(value) {
                return '"' + String(value).replace(/"/g, '""') + '"';
            }

            const csvContent = [
                headers,
                ...rows
            ].map(row =>
                row.map(escapeCSV).join(",")
            ).join("\r\n");

            const blob = new Blob(
                ["\uFEFF" + csvContent],
                { type: "text/csv;charset=utf-8;" }
            );

            const url = URL.createObjectURL(blob);

            const downloadLink = document.createElement("a");

            downloadLink.href = url;
            downloadLink.download = "TradeNova-Demo-Trade-History.csv";

            document.body.appendChild(downloadLink);
            downloadLink.click();
            downloadLink.remove();

            URL.revokeObjectURL(url);
        });
    }


    // ==========================================
    // 10. MANUAL DEMO TRADE SIMULATOR
    // ==========================================

    function runDemoTrade(botName, button) {

        if (!runningBots.has(botName)) {
            alert("Start this demo bot before running a demo trade.");
            return;
        }

        const slug = botName.toLowerCase().replace(/\s+/g, "-");

        const stakeInput = document.getElementById("stake-" + slug);
        const lossInput = document.getElementById("loss-" + slug);

        const tradeAmount = Number(stakeInput?.value ?? 10);
        const maxSessionLoss = Number(lossInput?.value ?? 50);

        if (
            !Number.isFinite(tradeAmount) ||
            tradeAmount < 1 ||
            tradeAmount > 1000 ||
            !Number.isFinite(maxSessionLoss) ||
            maxSessionLoss < 1 ||
            maxSessionLoss > 10000
        ) {
            alert("Please enter valid demo settings.");
            return;
        }

        if (demoBalance < tradeAmount) {
            alert("Your demo balance is too low for this stake.");
            return;
        }

        const percentage =
            demoResults[demoResultIndex % demoResults.length];

        const result = tradeAmount * percentage / 100;

        if (demoProfit + result < -maxSessionLoss) {
            alert(
                "Demo session loss limit reached. " +
                "This trade was not recorded."
            );
            return;
        }

        const direction = totalTrades % 2 === 0 ? "UP" : "DOWN";

        const trade = {
            bot: botName,
            market: "Demo Market",
            direction: direction,
            amount: tradeAmount,
            result: result,
            status: "DEMO",
            date: new Date().toLocaleString()
        };

        demoResultIndex++;

        demoBalance += result;
        demoProfit += result;
        totalTrades++;

        tradeRecords.unshift(trade);

        saveDemoData();

        updateDashboard();
        renderTradeTable();
        renderFullHistory();

        if (button) {

            button.textContent = "Trade Recorded";

            setTimeout(() => {
                button.textContent = "Run Demo Trade";
            }, 900);
        }
    }


    // ==========================================
    // 11. BOT START / STOP AND TRADE BUTTONS
    // ==========================================

    const botButtons = document.querySelectorAll(".bot-btn");

    botButtons.forEach(button => {

        const botName = button.dataset.bot;
        const botCard = button.closest(".bot-card");

        if (!botName || !botCard) return;

        const statusLabel = botCard.querySelector(".bot-status");

        const tradeButton = document.createElement("button");

        tradeButton.type = "button";
        tradeButton.className = "simulator-btn";
        tradeButton.textContent = "Run Demo Trade";

        button.insertAdjacentElement("afterend", tradeButton);

        tradeButton.addEventListener("click", () => {
            runDemoTrade(botName, tradeButton);
        });

        button.addEventListener("click", () => {

            if (runningBots.has(botName)) {

                runningBots.delete(botName);

                button.textContent = "Start Demo";
                button.classList.remove("running");
                button.setAttribute("aria-pressed", "false");

                if (statusLabel) {
                    statusLabel.textContent = "INACTIVE";
                    statusLabel.classList.remove("active");
                    statusLabel.classList.add("inactive");
                }

            } else {

                runningBots.add(botName);

                button.textContent = "Stop Demo";
                button.classList.add("running");
                button.setAttribute("aria-pressed", "true");

                if (statusLabel) {
                    statusLabel.textContent = "ACTIVE";
                    statusLabel.classList.remove("inactive");
                    statusLabel.classList.add("active");
                }
            }

            updateDashboard();
        });
    });


    // ==========================================
    // 12. BROKER CONNECTION PLACEHOLDER
    // ==========================================

    const connectBrokerButton = document.getElementById("connect-broker");

    if (connectBrokerButton) {

        connectBrokerButton.addEventListener("click", () => {

            alert(
                "Deriv integration is not connected yet.\n\n" +
                "TradeNova is currently running in demo mode. " +
                "No real broker orders are being placed."
            );
        });
    }


    // ==========================================
    // 13. NOTIFICATIONS
    // ==========================================

    const notificationButton = document.querySelector(".notification-btn");

    if (notificationButton) {

        notificationButton.addEventListener("click", () => {
            alert("You have no new notifications.");
        });
    }


    // ==========================================
    // 14. SETTINGS MANAGEMENT
    // ==========================================

    const saveSettingsButton = document.getElementById("save-settings");

    if (saveSettingsButton) {

        saveSettingsButton.addEventListener("click", () => {

            const username = document.getElementById(
                "settings-username"
            ).value.trim();

            const email = document.getElementById(
                "settings-email"
            ).value.trim();

            const notifications = document.getElementById(
                "settings-notifications"
            ).checked;

            if (!username) {
                alert("Please enter a display name.");
                return;
            }

            const settings = {
                username,
                email,
                notifications
            };

            try {

                localStorage.setItem(
                    "tradenovaSettings",
                    JSON.stringify(settings)
                );

                const message = document.getElementById(
                    "settings-message"
                );

                if (message) {
                    message.textContent =
                        "Your preferences have been saved successfully.";

                    message.style.color = "#22c98b";
                }

                const profileName = document.querySelector(
                    ".profile-information h3"
                );

                if (profileName) {
                    profileName.textContent = username;
                }

                const headerName = document.querySelector(
                    ".user-info strong"
                );

                if (headerName) {
                    headerName.textContent = username;
                }

            } catch (error) {
                alert("Your browser could not save these preferences.");
            }
        });
    }


    // Load saved settings.
    try {

        const savedSettings = JSON.parse(
            localStorage.getItem("tradenovaSettings") || "null"
        );

        if (savedSettings) {

            const usernameInput = document.getElementById(
                "settings-username"
            );

            const emailInput = document.getElementById(
                "settings-email"
            );

            const notificationsInput = document.getElementById(
                "settings-notifications"
            );

            if (usernameInput) {
                usernameInput.value =
                    savedSettings.username || "TradeNova User";
            }

            if (emailInput) {
                emailInput.value = savedSettings.email || "";
            }

            if (notificationsInput) {
                notificationsInput.checked =
                    savedSettings.notifications !== false;
            }

            const profileName = document.querySelector(
                ".profile-information h3"
            );

            if (profileName) {
                profileName.textContent =
                    savedSettings.username || "TradeNova User";
            }

            const headerName = document.querySelector(
                ".user-info strong"
            );

            if (headerName) {
                headerName.textContent =
                    savedSettings.username || "TradeNova User";
            }
        }

    } catch (error) {
        console.error("Could not load TradeNova settings:", error);
    }


    // ==========================================
    // 15. INITIALISE DASHBOARD
    // ==========================================

    updateDashboard();
    renderTradeTable();
    renderFullHistory();

    showSection("overview");

});
