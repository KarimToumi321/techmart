import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'webapp';
  get isAdmin() { return this.auth.isAdmin(); }
  get isLoggedIn() { return !!this.auth.getUser(); }

  constructor(private auth: AuthService, public router: Router) {}
}
