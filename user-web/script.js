// Verifica se o usuário está logado antes de exibir o conteúdo
if (localStorage.getItem("isLoggedIn") !== "true") {
  window.location.href = "login.html"; // Redireciona para a página de login
}

// --- Conteúdo principal do site ---

// Navegação
document.addEventListener("DOMContentLoaded", function () {
  const navLinks = document.querySelectorAll(".nav-link");
  const pages = document.querySelectorAll(".page");
  const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
  const navMenu = document.querySelector("nav ul");

  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      e.preventDefault();

      const targetPage = this.getAttribute("data-page");

      pages.forEach((page) => {
        page.classList.remove("active");
      });
      document.getElementById(targetPage).classList.add("active");

      navLinks.forEach((link) => {
        link.classList.remove("active");
      });
      this.classList.add("active");

      navMenu.classList.remove("active");

      if (targetPage === "mapa") {
        initMap();
      }
    });
  });

  mobileMenuBtn.addEventListener("click", function () {
    navMenu.classList.toggle("active");
  });

  initMap();
});

// Google Maps Initialization
let map;
let markers = [];
let infoWindow;

// Dados de exemplo para pontos de reciclagem com mais informações
const recyclingPoints = [
  {
    id: 1,
    name: "Ponto Eco-Central",
    lat: -23.55052,
    lng: -46.633308,
    materials: "Papel, Plástico, Vidro, Metal",
    description: "Um ponto de coleta central para a maioria dos materiais recicláveis, localizado no coração da cidade.",
    phone: "(11) 3333-4444",
    hours: "Seg-Sex: 08:00 - 18:00",
  },
  {
    id: 2,
    name: "Ecoponto Jardim Sul",
    lat: -23.60656,
    lng: -46.732,
    materials: "Papel, Plástico, Vidro, Eletrônicos",
    description: "Ecoponto especializado em eletrônicos e materiais comuns. Descarte de forma responsável.",
    phone: "(11) 5555-6666",
    hours: "Seg-Sáb: 09:00 - 17:00",
  },
  {
    id: 3,
    name: "Cooperativa Recicla Já",
    lat: -23.5413,
    lng: -46.6853,
    materials: "Vidro, Metal, Papelão",
    description: "Cooperativa que trabalha com a comunidade para reciclar vidro, metal e papelão. Apoie a economia local!",
    phone: "(11) 7777-8888",
    hours: "Seg-Sex: 07:00 - 19:00",
  },
  {
    id: 4,
    name: "Ponto de Coleta Vila Mariana",
    lat: -23.5857,
    lng: -46.6333,
    materials: "Todos os tipos",
    description: "Aceita todos os tipos de materiais recicláveis. Ideal para quem quer um descarte completo em um só lugar.",
    phone: "(11) 9999-0000",
    hours: "Todos os dias: 06:00 - 20:00",
  },
  {
    id: 5,
    name: "Associação de Reciclagem Paulista",
    lat: -23.535,
    lng: -46.65,
    materials: "Papel, Metal",
    description: "Focada na reciclagem de papel e metal. Ajude a reduzir o consumo de recursos naturais.",
    phone: "(11) 1111-2222",
    hours: "Seg-Qui: 08:30 - 17:30",
  },
  {
    id: 6,
    name: "Eco-Park Ibirapuera",
    lat: -23.587,
    lng: -46.657,
    materials: "Plástico, Vidro",
    description: "Ponto de coleta localizado perto do Parque Ibirapuera, ideal para um descarte consciente.",
    phone: "(11) 2222-3333",
    hours: "Ter-Dom: 09:00 - 18:00",
  },
  {
    id: 7,
    name: "Ponto do Lixo Consciente",
    lat: -23.595,
    lng: -46.69,
    materials: "Papel, Plástico, Vidro, Metal, Eletrônicos",
    description: "Uma estação de reciclagem completa, aceita desde lixo comum até eletrônicos.",
    phone: "(11) 4444-5555",
    hours: "Seg-Sáb: 08:00 - 17:00",
  },
  {
    id: 8,
    name: "Centro de Reúso SP",
    lat: -23.57,
    lng: -46.7,
    materials: "Vidro, Papelão, Óleo de Cozinha",
    description: "Especializado em materiais mais específicos, como óleo de cozinha usado. Faça a sua parte!",
    phone: "(11) 6666-7777",
    hours: "Seg-Sex: 09:00 - 16:00",
  },
  {
    id: 9,
    name: "Reciclar é Vida",
    lat: -23.52,
    lng: -46.75,
    materials: "Papel, Plástico",
    description: "Um ponto focado em papel e plástico, os recicláveis mais comuns. Ajude a salvar o planeta.",
    phone: "(11) 8888-9999",
    hours: "Seg-Sex: 08:00 - 18:00",
  },
  {
    id: 10,
    name: "Coleta Sustentável",
    lat: -23.51,
    lng: -46.61,
    materials: "Todos os tipos",
    description: "Aceita todos os tipos de materiais, um ponto versátil e conveniente para a sua reciclagem.",
    phone: "(11) 0000-1111",
    hours: "Seg-Sáb: 07:00 - 19:00",
  },
  {
    id: 11,
    name: "Estação de Triagem Oeste",
    lat: -23.55,
    lng: -46.72,
    materials: "Papelão, Plástico, Metal",
    description: "Estação de triagem profissional, para descarte de grandes volumes de materiais.",
    phone: "(11) 2222-4444",
    hours: "Seg-Sex: 08:00 - 18:00",
  },
  {
    id: 12,
    name: "Reciclagem ABC",
    lat: -23.65,
    lng: -46.55,
    materials: "Papel, Plástico, Vidro",
    description: "Atende toda a região do ABC. Ponto de fácil acesso.",
    phone: "(11) 3333-5555",
    hours: "Seg-Sáb: 09:00 - 17:00",
  },
  {
    id: 13,
    name: "Eco-Porto",
    lat: -23.56,
    lng: -46.62,
    materials: "Vidro, Metal",
    description: "Especializado na reciclagem de vidro e metal. Contribua para a economia circular.",
    phone: "(11) 4444-6666",
    hours: "Seg-Sex: 07:00 - 19:00",
  },
  {
    id: 14,
    name: "Ponto Ecológico Leste",
    lat: -23.54,
    lng: -46.58,
    materials: "Papel, Plástico",
    description: "Localizado na zona leste, este ponto aceita papel e plástico para reciclagem.",
    phone: "(11) 5555-7777",
    hours: "Todos os dias: 06:00 - 20:00",
  },
  {
    id: 15,
    name: "Reaproveite",
    lat: -23.59,
    lng: -46.61,
    materials: "Papel, Vidro",
    description: "Ponto de coleta focado em papel e vidro, ajudando a diminuir o lixo nos aterros.",
    phone: "(11) 6666-8888",
    hours: "Seg-Qui: 08:30 - 17:30",
  },
  {
    id: 16,
    name: "Central de Reciclagem ZN",
    lat: -23.5,
    lng: -46.64,
    materials: "Todos os tipos",
    description: "Central que recebe todos os tipos de materiais, um verdadeiro centro da reciclagem.",
    phone: "(11) 7777-9999",
    hours: "Ter-Dom: 09:00 - 18:00",
  },
  {
    id: 17,
    name: "Ponto de Descarte Consciente",
    lat: -23.56,
    lng: -46.67,
    materials: "Eletrônicos, Baterias",
    description: "Especializado no descarte de eletrônicos e baterias, um lixo que precisa de atenção especial.",
    phone: "(11) 8888-0000",
    hours: "Seg-Sáb: 08:00 - 17:00",
  },
  {
    id: 18,
    name: "Futuro Limpo",
    lat: -23.57,
    lng: -46.68,
    materials: "Papel, Plástico",
    description: "Com a missão de deixar o futuro mais limpo, este ponto aceita papel e plástico.",
    phone: "(11) 9999-1111",
    hours: "Seg-Sex: 09:00 - 16:00",
  },
  {
    id: 19,
    name: "Coleta Urbana",
    lat: -23.58,
    lng: -46.7,
    materials: "Vidro, Metal",
    description: "Um ponto de coleta essencial para a cidade, aceitando vidro e metal.",
    phone: "(11) 0000-2222",
    hours: "Seg-Sex: 08:00 - 18:00",
  },
  {
    id: 20,
    name: "Reciclagem Verde",
    lat: -23.53,
    lng: -46.66,
    materials: "Plástico, Metal",
    description: "Recicle seu plástico e metal aqui e ajude a proteger o meio ambiente.",
    phone: "(11) 1111-3333",
    hours: "Seg-Sáb: 07:00 - 19:00",
  },
  {
    id: 21,
    name: "Ponto de Coleta Centro",
    lat: -23.54,
    lng: -46.64,
    materials: "Todos os tipos",
    description: "Ponto de coleta no centro da cidade, ideal para o descarte rápido de qualquer material reciclável.",
    phone: "(11) 2222-5555",
    hours: "Todos os dias: 06:00 - 20:00",
  },
  {
    id: 22,
    name: "Eco-Vale",
    lat: -23.55,
    lng: -46.65,
    materials: "Papel, Plástico, Vidro",
    description: "Um vale de esperança para a reciclagem, aceita os três materiais mais comuns.",
    phone: "(11) 3333-6666",
    hours: "Seg-Qui: 08:30 - 17:30",
  },
  {
    id: 23,
    name: "Coleta Segura",
    lat: -23.56,
    lng: -46.66,
    materials: "Eletrônicos, Pilhas",
    description: "Descarte seus eletrônicos e pilhas de forma segura para o meio ambiente.",
    phone: "(11) 4444-7777",
    hours: "Ter-Dom: 09:00 - 18:00",
  },
  {
    id: 24,
    name: "Cidade Limpa",
    lat: -23.57,
    lng: -46.69,
    materials: "Vidro, Plástico",
    description: "Um ponto de coleta que contribui para uma cidade mais limpa e sustentável.",
    phone: "(11) 5555-8888",
    hours: "Seg-Sáb: 08:00 - 17:00",
  },
  {
    id: 25,
    name: "Ponto de Reciclagem Mooca",
    lat: -23.54,
    lng: -46.59,
    materials: "Papel, Plástico, Metal",
    description: "Localizado no bairro da Mooca, um ponto de coleta para os recicláveis mais comuns.",
    phone: "(11) 6666-9999",
    hours: "Seg-Sex: 09:00 - 16:00",
  },
  {
    id: 26,
    name: "Recicla Tudo",
    lat: -23.55,
    lng: -46.6,
    materials: "Todos os tipos",
    description: "Com um nome que já diz tudo, aqui você pode descartar qualquer tipo de material reciclável.",
    phone: "(11) 7777-0000",
    hours: "Seg-Sex: 08:00 - 18:00",
  },
  {
    id: 27,
    name: "Ponto de Coleta Ipiranga",
    lat: -23.58,
    lng: -46.61,
    materials: "Papelão, Vidro",
    description: "Ponto de coleta no bairro do Ipiranga, focado em papelão e vidro.",
    phone: "(11) 8888-1111",
    hours: "Seg-Sáb: 07:00 - 19:00",
  },
];

async function initMap() {
  if (typeof google === "undefined" || !google.maps) {
    console.log("Google Maps API not yet loaded. Aborting map initialization.");
    return;
  }

  const { Map } = await google.maps.importLibrary("maps");
  const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");
  const { Geocoder } = await google.maps.importLibrary("geocoding");

  const initialLocation = { lat: -23.55052, lng: -46.633308 };

  map = new Map(document.getElementById("map"), {
    center: initialLocation,
    zoom: 12,
    mapId: "DEMO_MAP_ID",
  });

  infoWindow = new google.maps.InfoWindow();

  addMarkersToMap(recyclingPoints);

  const geocoder = new Geocoder();
  const addressSearchInput = document.getElementById("address-search");

  addressSearchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      const query = addressSearchInput.value;
      if (query) {
        geocoder.geocode({ address: query }, (results, status) => {
          if (status === "OK" && results[0]) {
            map.setCenter(results[0].geometry.location);
            map.setZoom(14);
          } else {
            alert("Geocoding falhou. Por favor, tente novamente.");
          }
        });
      }
    }
  });

  async function goToMap(lat, lng) {
    await map.setCenter({ lat, lng });
    map.setZoom(16);
    const point = recyclingPoints.find(p => p.lat === lat && p.lng === lng);
    if (point) {
      const marker = markers.find(m => m.title === point.name);
      if (marker) {
        openInfoWindow(marker, point);
      }
    }
  }

  window.goToMap = goToMap;
}

function addMarkersToMap(points) {
  markers.forEach((marker) => marker.setMap(null));
  markers = [];

  points.forEach((point) => {
    const marker = new google.maps.Marker({
      position: { lat: point.lat, lng: point.lng },
      map: map,
      title: point.name,
      icon: {
        url: "./assets/icone_reciclagem.png",
        scaledSize: new google.maps.Size(60, 32),
      },
    });

    marker.addListener("click", () => {
      openInfoWindow(marker, point);
    });

    markers.push(marker);
  });
}

function openInfoWindow(marker, point) {
  infoWindow.setContent(`
    <div style="font-family: 'Poppins', sans-serif;">
      <h4 style="margin-bottom: 5px; color: #2ecc71;">${point.name}</h4>
      <p style="margin-bottom: 5px;"><strong>Descrição:</strong> ${point.description}</p>
      <p style="margin-bottom: 5px;"><strong>Telefone:</strong> ${point.phone}</p>
      <p style="margin-bottom: 5px;"><strong>Horário:</strong> ${point.hours}</p>
      <p style="margin-bottom: 5px;"><strong>Materiais:</strong> ${point.materials}</p>
      <a href="http://maps.google.com/maps?daddr=${point.lat},${point.lng}" target="_blank" style="display: inline-block; background-color: #3498db; color: white; padding: 8px 12px; text-decoration: none; border-radius: 5px; margin-top: 10px;">
        <i class="fas fa-directions"></i> Rota no Google Maps
      </a>
    </div>
  `);
  infoWindow.open(map, marker);
}

window.initMap = initMap;