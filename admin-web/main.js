// Simulação de dados (futuro backend/banco de dados)
let locations = [
    { id: 1, name: 'Ponto de Coleta Central', phone: '(11) 98765-4321', address: 'Av. Paulista, 1500, São Paulo', description: 'Coleta de lixo eletrônico e orgânico.', lat: -23.561353, lng: -46.656515, hours: 'Seg-Sex: 09h-18h' },
    { id: 2, name: 'Reciclagem Verde', phone: '(11) 91234-5678', address: 'R. Augusta, 2000, São Paulo', description: 'Coleta e processamento de plástico e papel.', lat: -23.551608, lng: -46.655829, hours: 'Seg-Sáb: 08h-17h' },
];

// Elementos da UI
const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');
const logoutButton = document.getElementById('logout-button');

const locationsTableBody = document.getElementById('locations-table-body');
const addLocationButton = document.getElementById('add-location-button');
const locationFormContainer = document.getElementById('location-form-container');
const locationForm = document.getElementById('location-form');
const locationIdInput = document.getElementById('location-id');
const locationNameInput = document.getElementById('location-name');
const locationPhoneInput = document.getElementById('location-phone');
const locationAddressInput = document.getElementById('location-address');
const locationDescriptionInput = document.getElementById('location-description');
const locationLatInput = document.getElementById('location-lat');
const locationLngInput = document.getElementById('location-lng');
const locationHoursInput = document.getElementById('location-hours');
const cancelLocationButton = document.getElementById('cancel-location-button');

let map; // Variável global para a instância do mapa
let markers = []; // Array para armazenar os marcadores do mapa

// --- Lógica de Login/Logout ---
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (email === 'admin@ecomapa.com' && password === 'senha123') {
        loginSection.classList.add('opacity-0');
        loginSection.classList.add('pointer-events-none');
        setTimeout(() => {
            loginSection.classList.add('hidden');
            dashboardSection.classList.remove('hidden');
            setTimeout(() => {
                dashboardSection.classList.remove('opacity-0');
                dashboardSection.classList.add('opacity-100');
            }, 50);
        }, 500);
        renderLocationsTable();
    } else {
        loginMessage.classList.remove('hidden');
    }
});

logoutButton.addEventListener('click', () => {
    dashboardSection.classList.add('opacity-0');
    setTimeout(() => {
        dashboardSection.classList.add('hidden');
        loginSection.classList.remove('hidden');
        setTimeout(() => {
            loginSection.classList.remove('opacity-0');
            loginSection.classList.remove('pointer-events-none');
            loginMessage.classList.add('hidden');
            loginForm.reset();
        }, 50);
    }, 500);
});

// --- Lógica de Locais ---
function renderLocationsTable() {
    locationsTableBody.innerHTML = '';
    locations.forEach(location => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${location.name}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${location.address}</td>
            <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button onclick="editLocation(${location.id})" class="text-indigo-600 hover:text-indigo-900 mr-2">Editar</button>
                <button onclick="deleteLocation(${location.id})" class="text-red-600 hover:text-red-900">Deletar</button>
            </td>
        `;
        locationsTableBody.appendChild(row);
    });
    hideLocationForm();
    if (map) {
        renderMapMarkers();
    }
}

addLocationButton.addEventListener('click', () => {
    showLocationForm();
});

function showLocationForm(location = null) {
    locationFormContainer.classList.remove('hidden');
    locationForm.reset();
    locationIdInput.value = '';
    if (location) {
        locationIdInput.value = location.id;
        locationNameInput.value = location.name;
        locationPhoneInput.value = location.phone;
        locationAddressInput.value = location.address;
        locationDescriptionInput.value = location.description;
        locationLatInput.value = location.lat;
        locationLngInput.value = location.lng;
        locationHoursInput.value = location.hours;
    }
}

function hideLocationForm() {
    locationFormContainer.classList.add('hidden');
}

cancelLocationButton.addEventListener('click', () => {
    hideLocationForm();
});

locationForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = locationIdInput.value;
    const newLocation = {
        id: id ? parseInt(id) : (locations.length > 0 ? Math.max(...locations.map(l => l.id)) + 1 : 1),
        name: locationNameInput.value,
        phone: locationPhoneInput.value,
        address: locationAddressInput.value,
        description: locationDescriptionInput.value,
        lat: parseFloat(locationLatInput.value),
        lng: parseFloat(locationLngInput.value),
        hours: locationHoursInput.value
    };
    if (id) {
        const locationIndex = locations.findIndex(l => l.id == id);
        if (locationIndex !== -1) {
            locations[locationIndex] = newLocation;
        }
    } else {
        locations.push(newLocation);
    }
    renderLocationsTable();
    hideLocationForm();
});

function editLocation(id) {
    const location = locations.find(l => l.id === id);
    if (location) {
        showLocationForm(location);
    }
}

function deleteLocation(id) {
    if (confirm('Tem certeza que deseja deletar este local?')) {
        locations = locations.filter(location => location.id !== id);
        renderLocationsTable();
    }
}

// --- Lógica do Google Maps ---
function initMap() {
    const initialLocation = { lat: -23.550520, lng: -46.633308 };
    map = new google.maps.Map(document.getElementById("map"), {
        center: initialLocation,
        zoom: 12,
        mapId: "DEMO_MAP_ID"
    });
    renderMapMarkers();
}

function renderMapMarkers() {
    markers.forEach(marker => marker.setMap(null));
    markers = [];
    const infoWindow = new google.maps.InfoWindow();
    
    // Define o ícone de reciclagem
    const iconBase = 'img/';
    const recyclingIcon = {
    url: iconBase + 'icone_reciclagem.png',
    scaledSize: new google.maps.Size(80, 60),
    origin: new google.maps.Point(0, 0),
    anchor: new google.maps.Point(40, 30)
    };

    locations.forEach(location => {
        const marker = new google.maps.Marker({
            position: { lat: location.lat, lng: location.lng },
            map: map,
            title: location.name,
            icon: recyclingIcon
        });

        marker.addListener("click", () => {
            infoWindow.setContent(`
                <div class="p-2">
                    <div class="title">${location.name}</div>
                    <div class="address">${location.address}</div>
                    <div class="description">${location.description}</div>
                </div>
            `);
            infoWindow.open({
                anchor: marker,
                map,
            });
        });
        markers.push(marker);
    });
}