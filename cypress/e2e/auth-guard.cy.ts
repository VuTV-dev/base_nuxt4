describe('Auth guard', () => {
  it('redirects /admin to /auth/login with redirect query', () => {
    cy.clearCookies()
    cy.visit('/admin', { failOnStatusCode: false })

    cy.location('pathname').should('eq', '/auth/login')
    cy.location('search').should('contain', 'redirect=/admin')
  })
})
