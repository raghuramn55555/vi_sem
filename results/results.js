const axios = require('axios');
const fs = require('fs');
const path = require('path');

const rollNumbers = ["23341a05h1", "23341a05h2", "23341a05h3"];
const baseUrl = "http://115.241.205.4/examresults/BTechReg4thSemMay2025Batch2023Rnd6s4v.aspx";

const outputFolder = path.join(__dirname, "results");
if (!fs.existsSync(outputFolder)) fs.mkdirSync(outputFolder);

async function fetchResults() {
  for (let roll of rollNumbers) {
    try {
      const response = await axios.post(baseUrl, new URLSearchParams({
        'hallticket': roll,
        // You may need to include other hidden fields like __VIEWSTATE, __EVENTVALIDATION
        // These can be scraped from the initial GET request to the page
      }).toString(), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      });

      const filePath = path.join(outputFolder, `${roll}.html`);
      fs.writeFileSync(filePath, response.data);
      console.log(`Saved result for ${roll}`);
    } catch (error) {
      console.error(`Error fetching result for ${roll}:`, error.message);
    }
  }
}

fetchResults();