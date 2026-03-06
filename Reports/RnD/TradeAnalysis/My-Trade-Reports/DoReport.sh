node ~/JulioBotPro/Reports/TradeFetcher/index --orders --exchange binance --key-file ~/JulioBotPro/My-Secrets/tradeFetcherSecret.json --out-file tradeData.csv --last-month
~/JulioBotPro/Reports/RnD/TradeAnalysis/TradeAnalysis/TradeAnalysis tradeData.csv 0 0 > tradeReport.csv
