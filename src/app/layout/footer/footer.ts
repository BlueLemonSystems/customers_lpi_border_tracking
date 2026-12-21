import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="d-footer">
      <div class="row align-items-center justify-content-between">
        <div class="col-auto">
          <p class="mb-0">
            Copyright &copy; {{ year }} <span class="fw-bold text-primary-600">Librado Piña Inc.</span> All Rights Reserved
          </p>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly year = new Date().getFullYear();
}
