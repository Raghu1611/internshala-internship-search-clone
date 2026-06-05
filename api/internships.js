const INTERNSHALA_SEARCH_URL = 'https://internshala.com/hiring/search';

export default async function handler(request, response) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

  if (request.method === 'OPTIONS') {
    response.status(204).end();
    return;
  }

  if (request.method !== 'GET') {
    response.status(405).json({ message: 'Method not allowed' });
    return;
  }

  try {
    const apiResponse = await fetch(INTERNSHALA_SEARCH_URL, {
      headers: {
        Accept: 'application/json, text/plain, */*',
        'User-Agent': 'Mozilla/5.0 InternshalaSearchClone/1.0',
      },
    });
    const contentType = apiResponse.headers.get('content-type') || 'text/plain; charset=utf-8';
    const body = await apiResponse.text();

    response.status(apiResponse.status);
    response.setHeader('Content-Type', contentType);
    response.send(body);
  } catch (error) {
    response.status(502).json({ message: 'Unable to reach Internshala search API' });
  }
}
