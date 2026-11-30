const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

// පරිගණකයේම දත්ත ගබඩා වන File එක (Portable exe තියෙන තැනම හෝ UserData වල)
const dataPath = path.join(app.getPath('userData'), 'buildrent-data.json');

// මුලින්ම App එක Open වෙද්දී Default Data සෑදීම
function initDatabase() {
  if (!fs.existsSync(dataPath)) {
    const initialData = {
      companyName: "බිල්ඩ්රෙන්ට් ඉදිකිරීම් උපකරණ (BuildRent)",
      equipment: [
        { id: "EQ-01", name: "Acrow Jack (ජැක්)", totalQty: 200, availableQty: 200, damagedQty: 0, dailyRate: 30 },
        { id: "EQ-02", name: "GI Pipe 10ft (පයිප්ප)", totalQty: 150, availableQty: 150, damagedQty: 0, dailyRate: 25 },
        { id: "EQ-03", name: "Concrete Mixer (මික්සර්)", totalQty: 5, availableQty: 5, damagedQty: 0, dailyRate: 3500 }
      ],
      customers: [],
      rentals: []
    };
    fs.writeFileSync(dataPath, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: "BuildRent POS - ඉදිකිරීම් උපකරණ කළමනාකරණ පද්ධතිය",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.setMenuBarVisibility(false);
  win.loadFile('index.html');
}

// දත්ත කියවීම (Load Data)
ipcMain.handle('get-data', () => {
  initDatabase();
  const raw = fs.readFileSync(dataPath, 'utf-8');
  return JSON.parse(raw);
});

// දත්ත සුරැකීම (Save Data)
ipcMain.handle('save-data', (event, newData) => {
  fs.writeFileSync(dataPath, JSON.stringify(newData, null, 2), 'utf-8');
  return { success: true, path: dataPath };
});

app.whenReady().then(() => {
  initDatabase();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
