import Order "mo:core/Order";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";


actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type Link = {
    id : Nat;
    title : Text;
    url : Text;
    platform : Text;
    order : Nat;
    active : Bool;
  };

  public type UserProfile = {
    name : Text;
  };

  var nextId = 0;
  let links = Map.empty<Nat, Link>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  module Link {
    public func compareByOrder(link1 : Link, link2 : Link) : Order.Order {
      Nat.compare(link1.order, link2.order);
    };
  };

  // Admin password check - for legacy frontend compatibility only
  // Real authorization is handled by AccessControl
  public query ({ caller }) func adminLogin(password : Text) : async Bool {
    password == "Admin123@";
  };

  // Link management functions - public read access, admin-only write access
  public query ({ caller }) func getActiveLinks() : async [Link] {
    // Public access - anyone can view active links
    links.values().toArray().filter(func(link) { link.active }).sort(Link.compareByOrder);
  };

  public query ({ caller }) func getAllLinks() : async [Link] {
    // Admin-only - viewing all links including inactive ones
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all links");
    };
    links.values().toArray().sort(Link.compareByOrder);
  };

  public shared ({ caller }) func addLink(title : Text, url : Text, platform : Text) : async Nat {
    // Admin-only - only admins can add links
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add links");
    };
    let id = nextId;
    let link : Link = {
      id;
      title;
      url;
      platform;
      order = id;
      active = true;
    };
    links.add(id, link);
    nextId += 1;
    id;
  };

  public shared ({ caller }) func updateLink(id : Nat, title : Text, url : Text, platform : Text) : async () {
    // Admin-only - only admins can update links
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update links");
    };
    switch (links.get(id)) {
      case (null) {
        Runtime.trap("Link not found");
      };
      case (?link) {
        let updatedLink : Link = {
          id;
          title;
          url;
          platform;
          order = link.order;
          active = link.active;
        };
        links.add(id, updatedLink);
      };
    };
  };

  public shared ({ caller }) func deleteLink(id : Nat) : async () {
    // Admin-only - only admins can delete links
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete links");
    };
    if (not links.containsKey(id)) {
      Runtime.trap("Link not found");
    };
    links.remove(id);
  };

  public shared ({ caller }) func reorderLink(id : Nat, newOrder : Nat) : async () {
    // Admin-only - only admins can reorder links
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can reorder links");
    };
    switch (links.get(id)) {
      case (null) {
        Runtime.trap("Link not found");
      };
      case (?link) {
        let updatedLink : Link = {
          id;
          title = link.title;
          url = link.url;
          platform = link.platform;
          order = newOrder;
          active = link.active;
        };
        links.add(id, updatedLink);
      };
    };
  };

  public shared ({ caller }) func toggleLink(id : Nat) : async () {
    // Admin-only - only admins can toggle link visibility
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can toggle links");
    };
    switch (links.get(id)) {
      case (null) {
        Runtime.trap("Link not found");
      };
      case (?link) {
        let updatedLink : Link = {
          id;
          title = link.title;
          url = link.url;
          platform = link.platform;
          order = link.order;
          active = not link.active;
        };
        links.add(id, updatedLink);
      };
    };
  };

  // User profile management functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    // Users can view their own profile
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    // Users can only view their own profile, admins can view any profile
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    // Users can save their own profile
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };
};
