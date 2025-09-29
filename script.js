const API_KEY = 'BkfY8tZel0SKd07aEEaE1t1ctG8eoGfHI3XUKrLG8jVx6FpPfa'; 
const API_SECRET = '2jnCnMbWjNbG4LTOGq4q7M6XIiNTjBgL5lxqJIT0';
const TOKEN_URL = 'https://api.petfinder.com/v2/oauth2/token';
const SEARCH_URL = 'https://api.petfinder.com/v2/animals';

let accessToken = null; 

async function getAccessToken() {
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', API_KEY);
    params.append('client_secret', API_SECRET);

    try {
        const response = await fetch(TOKEN_URL, {
            method: 'POST',
            body: params
        });

        if (!response.ok) {
            throw new Error(`Token request failed: ${response.status}`);
        }

        const data = await response.json();
        accessToken = data.access_token;
        console.log('Access Token acquired successfully.');
        return accessToken;

    } catch (error) {
        document.getElementById('results-container').innerHTML = '<p class="error">Error connecting to Petfinder API. Check your keys.</p>';
        console.error('OAuth Error:', error);
        return null;
    }
}

const locationInput = document.getElementById('location-input');
const typeSelect = document.getElementById('type-select');
const searchButton = document.getElementById('search-button');
const resultsContainer = document.getElementById('results-container');

searchButton.addEventListener('click', async () => {
    const location = locationInput.value.trim();
    const type = typeSelect.value;
    
    if (!location) {
        resultsContainer.innerHTML = '<p class="error">Please enter a location to search.</p>';
        return;
    }

    if (!accessToken) {
        const token = await getAccessToken();
        if (!token) return;
    }

    searchForPets(type, location);
});


async function searchForPets(type, location) {
    resultsContainer.innerHTML = '<p>Searching...</p>';
    
    const params = new URLSearchParams({
        type: type, 
        location: location,
        limit: 12
    });
    const url = `${SEARCH_URL}?${params.toString()}`;

    try {
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${accessToken}` 
            }
        });

        if (!response.ok) {
            throw new Error(`Search failed. Status: ${response.status}`);
        }

        const data = await response.json();
        displayPets(data.animals);

    } catch (error) {
        resultsContainer.innerHTML = `<p class="error">Could not fetch pets: ${error.message}</p>`;
        console.error('Search error:', error);
    }
}


function displayPets(animals) {
    resultsContainer.innerHTML = ''; 

    if (animals.length === 0) {
        resultsContainer.innerHTML = '<p>Sorry, no pets match your there!</p>';
        return;
    }

    animals.forEach(animal => {
        const name = animal.name;
        const breed = animal.breeds.primary;
        const age = animal.age;
        const city = animal.contact.address.city;
        const state = animal.contact.address.state;
        const imageUrl = animal.primary_photo_cropped ? animal.primary_photo_cropped.medium : 'placeholder.png';
        const profileUrl = animal.url;

        const card = document.createElement('div');
        card.className = 'pet-card';

        card.innerHTML = `
            <img src="${imageUrl}" alt="${name}" class="pet-image">
            <div class="card-content">
                <h3>${name} (${age})</h3>
                <p><strong>Breed:</strong> ${breed}</p>
                <p><strong>Location:</strong> ${city}, ${state}</p>
                <a href="${profileUrl}" target="_blank" class="reserve-button">Start Adoption Application</a>
            </div>
        `;

        resultsContainer.appendChild(card);
    });
}


getAccessToken();
