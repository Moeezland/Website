
fetch('components/footer.html')
    .then(response => {
        if (!response.ok) {
            throw new Error('Footer could not be loaded');
        }
        return response.text();
    })
    .then(html => {
        document.getElementById('site-footer').innerHTML = html;
    })
    .catch(error => console.error(error));
