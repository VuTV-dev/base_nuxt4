describe('Login page', () => {
  it('shows Japanese login heading', () => {
    cy.visit('/auth/login')
    cy.contains('ログイン').should('be.visible')
    cy.contains('管理画面にサインインしてください').should('be.visible')
  })

  it('validates invalid email', () => {
    cy.visit('/auth/login')

    cy.get('input#email').type('not-an-email')
    cy.get('input#password').type('12345678')
    cy.get('button[type="submit"]').click()

    cy.document().then((doc) => {
      cy.writeFile('cypress/debug/login.after-submit.html', doc.documentElement.outerHTML)
    })

    // If this changes due to VeeValidate/Zod i18n behavior, dump actual error text.
    cy.get('p.text-destructive')
      .should('have.length.at.least', 1)
      .then(($p) => {
        const allErrors = $p
          .toArray()
          .map((el) => (el as HTMLElement).innerText)
          .join('\n')
        expect(allErrors).to.contain('メールアドレス')
      })
  })
})
